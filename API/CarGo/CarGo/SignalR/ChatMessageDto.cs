namespace CarGo.SignalR
{
    public class ChatMessageDto
    {
        public string SenderConnectionId { get; set; }
        public string ReceiverConnectionId { get; set; }
        public string Message { get; set; }
    }
}
