#!/bin/sh
# Operator-only build asset. This does not install or activate a runner.
set -eu
umask 022

if [ "$#" -ne 1 ]; then
  echo "usage: build-runtime.sh <new-output-directory>" >&2
  exit 2
fi
runner_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
mkdir -- "$1"
build_dir=$(CDPATH= cd -- "$1" && pwd)
export PATH=/usr/bin:/bin LC_ALL=C SOURCE_DATE_EPOCH=1790313668
unset CFLAGS CPPFLAGS LDFLAGS LIBS PKG_CONFIG_PATH PKG_CONFIG_LIBDIR LD_PRELOAD LD_LIBRARY_PATH

# The runner's own libraries (build.js RUNNER_LIBRARIES): pinned Ubuntu 24.04
# packages from the Launchpad librarian, never the build host's /lib, so the
# build and the installed runner do not depend on the host's package state.
mkdir "$build_dir/packages" "$build_dir/root"
while read -r sha package; do
  curl -fL --proto '=https' --proto-redir '=https' --tlsv1.2 \
    "https://launchpad.net/ubuntu/+archive/primary/+files/$package" \
    -o "$build_dir/packages/$package"
  printf '%s  %s\n' "$sha" "$build_dir/packages/$package" | sha256sum --check --status
  dpkg-deb -x "$build_dir/packages/$package" "$build_dir/root"
done <<'PACKAGES'
e6fe66bfd5bbb40043020611458689937464965f928832128bb952deb6c4e37f libc6_2.39-0ubuntu8.13_amd64.deb
aa7fadbe33b78bcf99885318040601c550c208929565b179891d9a3cc2aa68cd libgcc-s1_14.2.0-4ubuntu2~24.04.1_amd64.deb
a51f8de7829211db961a31f02158058ad1a95f92ac6d0a5dff6350e2821c54c0 libstdc++6_14.2.0-4ubuntu2~24.04.1_amd64.deb
33fc96f1e008d27c042a3db9bcd16f7f4d49e866f7a3141b758a799328dbdc3f libseccomp2_2.5.5-1ubuntu3.1_amd64.deb
23c627c77c66552a658e62852f244f4946dc543898e0ec5428d5dc6bffde2d6a libcap2_2.66-5ubuntu2.4_amd64.deb
3ac608d78e9e981e14ba7ceb141a46e3dd3ae8d6dbb3a7ecafd2698fe9930584 libjson-c5_0.17-1build1_amd64.deb
PACKAGES

curl -fL --proto '=https' --tlsv1.2 \
  https://github.com/containers/crun/releases/download/1.30.1/crun-1.30.1.tar.gz \
  -o "$build_dir/source.tar.gz"
printf '%s  %s\n' 99d036d95113552b6df66c7c879432835504bf0e525fc0372745071df129527b "$build_dir/source.tar.gz" | sha256sum --check --status
tar -xzf "$build_dir/source.tar.gz" -C "$build_dir"
cd "$build_dir/crun-1.30.1"
patch --batch --fuzz=0 -p1 < "$runner_dir/crun.patch"
env -i PATH="$PATH" LC_ALL=C SOURCE_DATE_EPOCH="$SOURCE_DATE_EPOCH" \
  CC=/usr/bin/cc CFLAGS='-O2 -g0' \
  ./configure --disable-systemd --disable-criu --disable-shared > "$build_dir/configure.log" 2>&1
# Link-time only (configure must run its test programs with the host loader):
# crun's interpreter and RPATH are the installed runner's own (build.js
# RUNNER_LOADER, RUNNER_LIBRARY_PATH).
env -i PATH="$PATH" LC_ALL=C SOURCE_DATE_EPOCH="$SOURCE_DATE_EPOCH" \
  make -j2 LDFLAGS='-Wl,--dynamic-linker=/opt/deckyard-render/image/lib64/ld-linux-x86-64.so.2 -Wl,-rpath,/opt/deckyard-render/lib:/opt/deckyard-render/image/lib/x86_64-linux-gnu -Wl,--disable-new-dtags' \
  > "$build_dir/make.log" 2>&1
install -m 0555 crun "$build_dir/crun"
cd "$build_dir"
libraries="$build_dir/root/usr/lib/x86_64-linux-gnu"
{
  "$libraries/ld-linux-x86-64.so.2" --inhibit-cache --library-path "$libraries" ./crun --version
  /usr/bin/cc --version
  dpkg-query -W libc6 libc6-dev libcap2 libcap-dev libjson-c5 libjson-c-dev libseccomp2 libseccomp-dev binutils make
  sha256sum crun source.tar.gz "$runner_dir/crun.patch" packages/*.deb
  readelf -l -d crun | grep -E 'interpreter|NEEDED|RPATH|RUNPATH'
} > receipt.txt
echo "Runtime candidate built at $build_dir (crun and root/). No installation or activation."
