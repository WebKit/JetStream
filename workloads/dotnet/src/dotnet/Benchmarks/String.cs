﻿// Licensed to the .NET Foundation under one or more agreements.
// The .NET Foundation licenses this file to you under the MIT license.

using System;
using System.Runtime.InteropServices;
using System.Globalization;

namespace Sample
{
    class StringTask : BenchTask
    {
        public override string Name => "String";
        Measurement[] measurements;

        public StringTask()
        {
            measurements = new Measurement[] {
                new NormalizeMeasurement(),
                new IsNormalizedMeasurement(),
                new NormalizeMeasurementASCII(),
                new TextInfoToLower(),
                new TextInfoToUpper(),
                new TextInfoToTitleCase(),
                new StringCompareMeasurement(),
                new StringEqualsMeasurement(),
                new CompareInfoCompareMeasurement(),
                new CompareInfoStartsWithMeasurement(),
                new CompareInfoEndsWithMeasurement(),
                new StringStartsWithMeasurement(),
                new StringEndsWithMeasurement(),
                new StringIndexOfMeasurement(),
                new StringLastIndexOfMeasurement(),
            };
        }

        public override Measurement[] Measurements
        {
            get
            {
                return measurements;
            }
        }

        public abstract class StringMeasurement : BenchTask.Measurement
        {
            public override int InitialSamples => 3;
            // Keep len >= 4096 chars (8192 bytes UTF-16) so Normalize/ToLower/ToUpper/ToTitleCase
            // results stay above Mono SGen's 8000-byte Large Object Space threshold, preserving
            // the original 64K LOS allocation behavior instead of shifting into SGen's nursery.
            protected const int len = 4 * 1024;
            protected string str;

            protected (char[] data, Random random) InitializeString()
            {
                var data = new char[len];
                var random = new Random(123456);
                for (int i = 0; i < len; i++)
                {
                    data[i] = (char)random.Next(0xd800);
                }
                str = new string(data);
                return (data, random);
            }

            public override void Initialize()
            {
                InitializeString();
            }
        }

        public class NormalizeMeasurement : StringMeasurement
        {
            public override string Name => "Normalize";
            public override int RunStep() => str.Normalize().Length;
        }

        public class IsNormalizedMeasurement : StringMeasurement
        {
            public override string Name => "IsNormalized";
            public override int RunStep() => str.IsNormalized() ? 1 : 0;
        }

        public abstract class ASCIIStringMeasurement : StringMeasurement
        {
            public override void Initialize()
            {
                var data = new char[len];
                var random = new Random(123456);
                for (int i = 0; i < len; i++)
                    data[i] = (char)random.Next(0x80);

                str = new string(data);
            }
        }

        public class NormalizeMeasurementASCII : ASCIIStringMeasurement
        {
            public override string Name => "Normalize ASCII";
            public override int RunStep() => str.Normalize().Length;
        }

        public class TextInfoMeasurement : StringMeasurement
        {
            protected TextInfo textInfo;

            public override void Initialize()
            {
                textInfo = new CultureInfo("de-DE").TextInfo;
                base.Initialize();
            }
            public override string Name => "TextInfo";
        }

        public class TextInfoToLower : TextInfoMeasurement
        {
            public override string Name => "TextInfo ToLower";
            public override int RunStep() => textInfo.ToLower(str).Length;
        }

        public class TextInfoToUpper : TextInfoMeasurement
        {
            public override string Name => "TextInfo ToUpper";
            public override int RunStep() => textInfo.ToUpper(str).Length;
        }

        public class TextInfoToTitleCase : TextInfoMeasurement
        {
            public override string Name => "TextInfo ToTitleCase";
            public override int RunStep() => textInfo.ToTitleCase(str).Length;
        }

        // All cultures used by subclasses below must have collation data in icudt_no_CJK.dat.
        public abstract class StringsCompare : StringMeasurement
        {
            public override int InitialSamples => 5;

            protected string strAsciiSuffix;
            protected string strAsciiPrefix;
            protected string needleSameAsStrEnd;
            protected string needleSameAsStrStart;

            public void InitializeStringsForComparison()
            {
                var (data, random) = InitializeString();
                needleSameAsStrEnd = new string(new ArraySegment<char>(data, len - 10, 10));
                needleSameAsStrStart = new string(new ArraySegment<char>(data, 0, 10));
                // worst case: strings may differ only with the last/first char
                char originalLastChar = data[len-1];
                data[len-1] = (char)random.Next(0x80);
                strAsciiSuffix = new string(data);
                data[len-1] = originalLastChar;
                data[0] = (char)random.Next(0x80);
                strAsciiPrefix = new string(data);
            }
            public override string Name => "Strings Compare Base";
        }

        public class StringCompareMeasurement :  StringsCompare
        {
            protected CultureInfo cultureInfo;

            public override void Initialize()
            {
                cultureInfo = new CultureInfo("sk-SK");
                InitializeStringsForComparison();
            }
            public override string Name => "String Compare";
            public override int RunStep() => string.Compare(str, strAsciiSuffix, cultureInfo, CompareOptions.None);
        }

        public class StringEqualsMeasurement : StringsCompare
        {
            public override void Initialize()
            {
                InitializeStringsForComparison();
            }
            public override string Name => "String Equals";
            public override int RunStep() => string.Equals(str, strAsciiSuffix, StringComparison.InvariantCulture) ? 1 : 0;
        }

        public class CompareInfoCompareMeasurement : StringsCompare
        {
            protected CompareInfo compareInfo;

            public override void Initialize()
            {
                compareInfo = new CultureInfo("tr-TR").CompareInfo;
                InitializeStringsForComparison();
            }
            public override string Name => "CompareInfo Compare";
            public override int RunStep() => compareInfo.Compare(str, strAsciiSuffix);
        }

        public class CompareInfoStartsWithMeasurement : StringsCompare
        {
            protected CompareInfo compareInfo;

            public override void Initialize()
            {
                compareInfo = new CultureInfo("pl-PL").CompareInfo;
                InitializeStringsForComparison();
            }
            public override string Name => "CompareInfo IsPrefix";
            public override int RunStep() => compareInfo.IsPrefix(str, strAsciiSuffix) ? 1 : 0;
        }

        public class CompareInfoEndsWithMeasurement : StringsCompare
        {
            protected CompareInfo compareInfo;

            public override void Initialize()
            {
                compareInfo = new CultureInfo("it-IT").CompareInfo;
                InitializeStringsForComparison();
            }
            public override string Name => "CompareInfo IsSuffix";
            public override int RunStep() => compareInfo.IsSuffix(str, strAsciiPrefix) ? 1 : 0;
        }

        public class StringStartsWithMeasurement : StringsCompare
        {
            protected CultureInfo cultureInfo;

            public override void Initialize()
            {
                cultureInfo = new CultureInfo("cs-CZ");
                InitializeStringsForComparison();
            }
            public override string Name => "String StartsWith";
            public override int RunStep() => str.StartsWith(strAsciiSuffix, false, cultureInfo) ? 1 : 0;
        }

        public class StringEndsWithMeasurement : StringsCompare
        {
            protected CultureInfo cultureInfo;

            public override void Initialize()
            {
                cultureInfo = new CultureInfo("nb-NO");
                InitializeStringsForComparison();
            }
            public override string Name => "String EndsWith";
            public override int RunStep() => str.EndsWith(strAsciiPrefix, false, cultureInfo) ? 1 : 0;
        }

        public class StringIndexOfMeasurement : StringsCompare
        {
            protected CompareInfo compareInfo;

            public override void Initialize()
            {
                compareInfo = new CultureInfo("nb-NO").CompareInfo;
                InitializeStringsForComparison();
            }
            public override string Name => "String IndexOf";
            public override int RunStep() => compareInfo.IndexOf(str, needleSameAsStrEnd, CompareOptions.None);
        }

        public class StringLastIndexOfMeasurement : StringsCompare
        {
            protected CompareInfo compareInfo;

            public override void Initialize()
            {
                compareInfo = new CultureInfo("nb-NO").CompareInfo;
                InitializeStringsForComparison();
            }
            public override string Name => "String LastIndexOf";
            public override int RunStep() => compareInfo.LastIndexOf(str, needleSameAsStrStart, CompareOptions.None);
        }
    }
}
