/*
 * Copyright (C) 2025 Microsoft Corporation. All rights reserved.
 * 
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
 *    notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
 *    notice, this list of conditions and the following disclaimer in the
 *    documentation and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY APPLE INC. AND ITS CONTRIBUTORS ``AS IS''
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO,
 * THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
 * PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL APPLE INC. OR ITS CONTRIBUTORS
 * BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
 * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
 * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
 * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
 * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
 * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF
 * THE POSSIBILITY OF SUCH DAMAGE.
 */

class Benchmark {
    async init() {
        // Match the boot config that `dotnet publish` embeds in the AOT build's
        // dotnet.js, which lists every assembly under `coreAssembly`.
        const isCore = dotnetFlavor === "aot";

        this.config = {
            mainAssemblyName: "dotnet.dll",
            globalizationMode: "custom",
            assets: [
                {
                    name: "dotnet.runtime.js",
                    resolvedUrl:  JetStream.preload.dotnetRuntimeUrl,
                    moduleExports: await JetStream.dynamicImport(JetStream.preload.dotnetRuntimeUrl),
                    behavior: "js-module-runtime"
                },
                {
                    name: "dotnet.native.js",
                    resolvedUrl:  JetStream.preload.dotnetNativeUrl,
                    moduleExports: await JetStream.dynamicImport(JetStream.preload.dotnetNativeUrl),
                    behavior: "js-module-native"
                },
                {
                    name: "dotnet.native.wasm",
                    resolvedUrl:  JetStream.preload.wasmBinaryUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.wasmBinaryUrl),
                    behavior: "dotnetwasm"
                },
                {
                    name: "icudt_no_CJK.dat",
                    resolvedUrl:  JetStream.preload.icuCustomUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.icuCustomUrl),
                    behavior: "icu"
                },
                {
                    name: "System.Collections.wasm",
                    resolvedUrl:  JetStream.preload.dllCollectionsUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllCollectionsUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.ComponentModel.Primitives.wasm",
                    resolvedUrl:  JetStream.preload.dllComponentModelPrimitivesUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllComponentModelPrimitivesUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.ComponentModel.TypeConverter.wasm",
                    resolvedUrl:  JetStream.preload.dllComponentModelTypeConverterUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllComponentModelTypeConverterUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.Drawing.Primitives.wasm",
                    resolvedUrl:  JetStream.preload.dllDrawingPrimitivesUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllDrawingPrimitivesUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.Drawing.wasm",
                    resolvedUrl:  JetStream.preload.dllDrawingUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllDrawingUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.IO.Pipelines.wasm",
                    resolvedUrl:  JetStream.preload.dllIOPipelinesUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllIOPipelinesUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.Linq.wasm",
                    resolvedUrl:  JetStream.preload.dllLinqUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllLinqUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.Memory.wasm",
                    resolvedUrl:  JetStream.preload.dllMemoryUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllMemoryUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.ObjectModel.wasm",
                    resolvedUrl:  JetStream.preload.dllObjectModelUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllObjectModelUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.Private.CoreLib.wasm",
                    resolvedUrl:  JetStream.preload.dllPrivateCorelibUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllPrivateCorelibUrl),
                    behavior: "assembly",
                    isCore: true
                },
                {
                    name: "System.Runtime.InteropServices.JavaScript.wasm",
                    resolvedUrl:  JetStream.preload.dllRuntimeInteropServicesJavaScriptUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllRuntimeInteropServicesJavaScriptUrl),
                    behavior: "assembly",
                    isCore: true
                },
                {
                    name: "System.Security.Cryptography.wasm",
                    resolvedUrl:  JetStream.preload.dllSecurityCryptographyUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllSecurityCryptographyUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.Text.Encodings.Web.wasm",
                    resolvedUrl:  JetStream.preload.dllTextEncodingsWebUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllTextEncodingsWebUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "System.Text.Json.wasm",
                    resolvedUrl:  JetStream.preload.dllTextJsonUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllTextJsonUrl),
                    behavior: "assembly",
                    isCore
                },
                {
                    name: "dotnet.wasm",
                    resolvedUrl:  JetStream.preload.dllAppUrl,
                    buffer: await JetStream.getBinary(JetStream.preload.dllAppUrl),
                    behavior: "assembly",
                    isCore: true
                }
            ]
        };

        this.dotnet = (await JetStream.dynamicImport(JetStream.preload.dotnetUrl)).dotnet;

        // This drives the workload size for BenchTasks half of the test.
        this.benchTasksBatchSize = dotnetFlavor === "aot" ? 2 : 1;

        // These drive the workload size for RayTrace half of the test.
        this.sceneWidth = dotnetFlavor === "aot" ? 100 : 50;
        this.sceneHeight = dotnetFlavor === "aot" ? 100 : 50;

        this.checksums = [];
    }
    async runIteration() {
        if (!this.exports) {
            const api = await this.dotnet.withModuleConfig({ locateFile: e => e }).withConfig(this.config).create();
            this.exports = await api.getAssemblyExports("dotnet.dll");
        }

        const checksum = this.exports.Interop.RunIteration(
            this.benchTasksBatchSize,
            this.sceneWidth,
            this.sceneHeight
        );
        this.checksums.push(checksum);
    }
    validate(iterations) {
        // Checksum covers executed step counts, BenchTask result sizes/outcomes, and
        // RayTracer pixels; depends on batch/scene sizes and the .NET/ICU build, so
        // update these constants after running build.sh or retuning.
        const expected = dotnetFlavor === "aot" ? -735610458 : 1724631220;
        if (this.checksums.length !== iterations)
            throw new Error(`Expected ${iterations} iterations, got ${this.checksums.length}`);
        for (let i = 0; i < this.checksums.length; i++) {
            if (this.checksums[i] !== expected)
                throw new Error(`Iteration ${i} checksum mismatch: got ${this.checksums[i]}, expected ${expected}`);
        }
    }
}
