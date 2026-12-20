using System.Security.Cryptography;
using System.Text;

namespace StarkKod.Api.Analytics;

/// <summary>
/// visitor_hash = SHA256(günlük_tuz + IP + User-Agent), küçük harf hex (spec §4.4).
/// IP yalnızca bu hesap için bellekte kullanılır; hiçbir yere yazılmaz.
/// </summary>
public static class VisitorHasher
{
    public static string Hash(string dailySalt, string ip, string userAgent)
    {
        var input = Encoding.UTF8.GetBytes($"{dailySalt}\n{ip}\n{userAgent}");
        return Convert.ToHexStringLower(SHA256.HashData(input));
    }
}
