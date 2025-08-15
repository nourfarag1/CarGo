namespace CarGo.SignalR
{
    public class FinalizeNotificationDto
    {
        public int OrderId { get; set; }
        public string ProviderId { get; set; }
        public string Message { get; set; } = "Provider has finished and is requesting to finalize the service";
        public string ClientConnectionId { get; set; }
    }
}
