namespace StarkKod.Api.Analytics;

public sealed class AnalyticsOptions
{
    /// <summary>ANALYTICS_STORE_BOTS=true ise bot oturumları is_bot=true ile yazılır; değilse hiç yazılmaz.</summary>
    public bool StoreBots { get; set; }
}
