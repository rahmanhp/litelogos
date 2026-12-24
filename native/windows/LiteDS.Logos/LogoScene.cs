using System.Globalization;
using System.Numerics;
using Windows.UI;

namespace LiteDS.Logos;

/// <summary>One step of a scene. The format is described in scripts/native/scene.ts of the Lite Logos repository.</summary>
internal abstract record Step
{
    internal sealed record Fill(string Path, bool EvenOdd, Paint Paint) : Step;

    internal sealed record Stroke(string Path, float Width, int Cap, int Join, float Miter, Paint Paint) : Step;

    internal sealed record Picture(byte[] Data, float Width, float Height) : Step;

    internal sealed record Transform(Matrix3x2 Matrix, List<Step> Steps) : Step;

    internal sealed record Clip(string Path, bool EvenOdd, List<Step> Steps) : Step;

    internal sealed record Layer(float Opacity, int Blend, List<Step> Steps) : Step;

    internal sealed record Blur(float Sigma, List<Step> Steps) : Step;

    internal sealed record Shadows(List<Shadow> List, List<Step> Steps) : Step;

    internal sealed record InnerShadow(Shadow Shadow, List<Step> Steps) : Step;

    internal sealed record Mask(bool Luminance, List<Step> Shape, List<Step> Steps) : Step;
}

internal sealed record Shadow(Vector2 Offset, float Sigma, Color Color);

internal abstract record Paint
{
    internal sealed record Solid(Color Color) : Paint;

    internal sealed record Linear(Vector2 Start, Vector2 End, List<(float Offset, Color Color)> Stops) : Paint;

    /// <summary>The matrix places the unit circle.</summary>
    internal sealed record Radial(Matrix3x2 Matrix, List<(float Offset, Color Color)> Stops) : Paint;
}

/// <summary>A logo as drawing steps, in the units of its view box.</summary>
internal sealed class LogoScene
{
    private readonly string[] records;
    private int next = 1;

    internal LogoScene(string source)
    {
        records = source.Split('|');
        var size = Numbers(records[0], ' ');
        (Width, Height) = (size[0], size[1]);
        Steps = Group();
    }

    internal float Width { get; }

    internal float Height { get; }

    internal List<Step> Steps { get; }

    private static float Number(string text) => float.Parse(text, NumberStyles.Float, CultureInfo.InvariantCulture);

    private static float[] Numbers(string text, char separator = ',') => Array.ConvertAll(text.Split(separator), Number);

    private static Matrix3x2 Matrix(float[] v) => new(v[0], v[1], v[2], v[3], v[4], v[5]);

    private static Color Hex(string text)
    {
        var value = uint.Parse(text, NumberStyles.HexNumber, CultureInfo.InvariantCulture);
        if (text.Length == 6) value = (value << 8) | 0xFF;
        return Color.FromArgb((byte)value, (byte)(value >> 24), (byte)(value >> 16), (byte)(value >> 8));
    }

    private static Shadow ReadShadow(string text)
    {
        var parts = text.Split(',');
        return new(new(Number(parts[0]), Number(parts[1])), Number(parts[2]), Hex(parts[3]));
    }

    private static Paint ReadPaint(string text)
    {
        var parts = text.Split(';');
        if (parts.Length == 1) return new Paint.Solid(Hex(text));
        var v = Numbers(parts[0][1..]);
        var stops = parts.Skip(1).Select(part => part.Split(',')).Select(pair => (Number(pair[0]), Hex(pair[1]))).ToList();
        if (text[0] == 'R') return new Paint.Radial(Matrix(v), stops);
        var (start, end) = (new Vector2(v[0], v[1]), new Vector2(v[2], v[3]));
        // SVG paints a gradient without a length in its last color.
        return start == end || stops.Count < 2 ? new Paint.Solid(stops[^1].Item2) : new Paint.Linear(start, end, stops);
    }

    private List<Step> Group()
    {
        var steps = new List<Step>();
        while (next < records.Length)
        {
            var record = records[next++];
            if (record is "x" or "n") break;
            steps.Add(Read(record[0], record[2..]));
        }
        return steps;
    }

    private Step Read(char kind, string body)
    {
        switch (kind)
        {
            case 'f' or 'e':
            {
                var parts = body.Split(' ', 2);
                return new Step.Fill(parts[1], kind == 'e', ReadPaint(parts[0]));
            }
            case 's':
            {
                var parts = body.Split(' ', 3);
                var v = Numbers(parts[0]);
                return new Step.Stroke(parts[2], v[0], (int)v[1], (int)v[2], v[3], ReadPaint(parts[1]));
            }
            case 'p':
            {
                var parts = body.Split(' ', 2);
                var size = Numbers(parts[0]);
                return new Step.Picture(Convert.FromBase64String(parts[1]), size[0], size[1]);
            }
            case 't':
                return new Step.Transform(Matrix(Numbers(body)), Group());
            case 'c' or 'k':
                return new Step.Clip(body, kind == 'k', Group());
            case 'g':
            {
                var v = Numbers(body);
                return new Step.Layer(v[0], (int)v[1], Group());
            }
            case 'b':
                return new Step.Blur(Number(body), Group());
            case 'd':
                return new Step.Shadows(body.Split(';').Select(ReadShadow).ToList(), Group());
            case 'i':
                return new Step.InnerShadow(ReadShadow(body), Group());
            case 'm':
            {
                var shape = Group();
                return new Step.Mask(body == "1", shape, Group());
            }
            default:
                throw new FormatException($"Unknown step {kind}");
        }
    }
}
