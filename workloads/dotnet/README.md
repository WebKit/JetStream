# .NET on WebAssembly

Tests [.NET on WebAssembly](https://github.com/dotnet/runtime). This benchmark tests operations
on .NET implementation of String, JSON serialization, specifics of .NET exceptions and computation
of a 3D scene using Mono Interpreter & AOT. Source code: [.NET](workloads/dotnet)

## The Benchmark

Consists of two halves that run synchronously on each iteration and return a deterministic checksum verified by `validate()`:

1) BenchTasks, a series of micro-benchmarks across three suites:
    1) Exception handling (`ExceptionsTask`: non-throwing baselines plus throw/catch/filter).
    1) JSON serialization/deserialization (`JsonTask`).
    1) String and ICU globalization operations (`StringTask`, backed by `icudt_no_CJK.dat`).

1) Single-threaded RayTracer.

They run with flavor-specific batch and scene sizes configured in `benchmark.js`.


## Build instructions

Download .NET SDK 11.0 from [dotnet.microsoft.com/download/dotnet/11.0](https://dotnet.microsoft.com/download/dotnet/11.0) and install the `wasm-tools` workload (`dotnet workload install wasm-tools`).

Run `build.sh` script. It will build the benchmark code twice (for Mono interpreter & AOT). If a toolchain or workload update changes the deterministic output checksums, update the expected values in `benchmark.js`.

## Background on .NET / build output files

Mono AOT works in a "mixed mode". It is not able to compile all code patterns and in various scenarios it falls back to interpreter.
Because of that we are still loading managed dlls (all the other not-`dotnet.native.wasm` files).

Structure of the build output

- `dotnet.js` is entrypoint JavaScript with public API.
- `dotnet.runtime.js` is internal implementation of JavaScript logic for .NET.
- `dotnet.native.js` is emscripten module configured for .NET.
- `dotnet.native.wasm` is unmanaged code (Mono runtime + AOT compiled code).
- `System.*.wasm` is .NET BCL that has unused code trimmed away.
- `dotnet.wasm` is the benchmark code.
