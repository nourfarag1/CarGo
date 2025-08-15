namespace CarGo.Models.DTO
{
    public class OrderResponseDto
    {
        public int OrderId { get; set; }
        public string ClientId { get; set; }
        public string ClientFullName { get; set; }
        public int ServiceId { get; set; }
        public string Status { get; set; }
        public decimal TotalPrice { get; set; }
        public DateTime OrderDate { get; set; }
        public double ClientLat { get; set; }
        public double ClientLng { get; set; }
        public string ConnectionId { get; set; }
    }
}
