#! /bin/bash

# Expects to have .NET SDK 11.0 with `wasm-tools` installed.
# Installation options:
# A) Download and manually install from https://dotnet.microsoft.com/download/dotnet/11.0
# B) "Scripted install" as described in
# https://learn.microsoft.com/en-us/dotnet/core/install/linux-scripted-manual#scripted-install:
#   `wget https://dot.net/v1/dotnet-install.sh -O dotnet-install.sh && chmod +x ./dotnet-install.sh`, then
#   `./dotnet-install.sh --channel 11.0` (You must provide the 11.0 channel, otherwise it will install 10.0).
# Finally `sudo dotnet workload install wasm-tools` (without sudo for a user
# installation of dotnet, e.g., with option B above).

rm -r src/dotnet/bin src/dotnet/obj ./build-interp ./build-aot build.log

touch build.log
BUILD_LOG="$(realpath build.log)"

echo "Built on $(date -u '+%Y-%m-%dT%H:%M:%SZ')\n" | tee -a "$BUILD_LOG"
echo "Toolchain versions" | tee -a "$BUILD_LOG"
echo -n "dotnet " | tee -a "$BUILD_LOG"
dotnet --version | tee -a "$BUILD_LOG"

for version in "interp" "aot"; do
    echo "Building $version..." | tee -a "$BUILD_LOG"

    DOTNET_ARGS=""
    if [ "$version" == "aot" ]; then
        DOTNET_ARGS+=" -p:RunAOTCompilation=true"
    fi
    # Use deterministic builds and don't embed build directory paths to avoid spurious binary updates.
    dotnet publish -o ./build-$version ./src/dotnet/dotnet.csproj -p:Deterministic=true -p:DeterministicSourcePaths=true $DOTNET_ARGS

    # Silence warning on ArrayBuffer instantiation, which we intentionally use
    # to keep the workload consistent between browsers and shells (the latter
    # don't always support streaming compilation.)
    perl -pi -e "s|\Q&&\E[a-zA-Z]\Q('WebAssembly resource does not have the expected content type \"application/wasm\", so falling back to slower ArrayBuffer instantiation.')\E||g" ./build-$version/wwwroot/_framework/dotnet.js

    # The runtime's JS accesses the wasm memory through typed-array views in
    # host byte order. Wrap them on big-endian hosts (see the helper file).
    NATIVE_JS="./build-$version/wwwroot/_framework/dotnet.native.js"
    perl -pi -e 's/= new (Int16|Uint16|Int32|Uint32|Float32|Float64|BigInt64|BigUint64)Array\(b\);/= __wasmHeapView($1Array, b);/' "$NATIVE_JS"
    if [ "$(grep -c '__wasmHeapView(' "$NATIVE_JS")" != 8 ]; then
        echo "Error: unexpected heap view setup in dotnet.native.js" >&2
        exit 1
    fi
    cat big-endian-heap-views.js "$NATIVE_JS" > "$NATIVE_JS.tmp"
    mv "$NATIVE_JS.tmp" "$NATIVE_JS"

    echo "Copying symbol maps..." | tee -a "$BUILD_LOG"
    cp ./src/dotnet/obj/Release/net11.0/wasm/for-publish/dotnet.native.js.symbols ./build-$version/wwwroot/_framework/

    # Remove unused unconfigured dotnet.js emitted in the publish root alongside web.config.
    rm -f ./build-$version/dotnet.js
done

rm -rf src/dotnet/bin src/dotnet/obj
