using System;
using System.Runtime.InteropServices.JavaScript;

[assembly:System.Runtime.Versioning.SupportedOSPlatform("browser")]

static class Program
{
    static void Main()
    {
        // Noop
    }
}

static partial class Interop
{
    static BenchTask[] tasks =
    [
        new Sample.ExceptionsTask(),
        new Sample.JsonTask(),
        new Sample.StringTask()
    ];

    static bool initialized;

    [JSExport]
    public static int RunIteration(int benchTasksBatchSize, int sceneWidth, int sceneHeight)
    {
        if (!initialized)
        {
            foreach (var task in tasks)
            {
                task.Initialize();
                foreach (var measurement in task.Measurements)
                {
                    measurement.Initialize();
                }
            }
            initialized = true;
        }

        int checksum = 0;

        // BenchTasks
        foreach (var task in tasks)
        {
            foreach (var measurement in task.Measurements)
            {
                checksum = unchecked(checksum * 31 + measurement.RunBatch(benchTasksBatchSize));
            }
        }

        // RayTracer
        MainJS.PrepareToRender(sceneWidth, sceneHeight);
        checksum = unchecked(checksum * 31 + MainJS.Render());

        return checksum;
    }
}