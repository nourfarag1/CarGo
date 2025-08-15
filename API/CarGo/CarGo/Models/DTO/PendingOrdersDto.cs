namespace CarGo.Models.DTO
{
    public class PendingOrdersDto
    {
        public int OrderId { get; set; }         
        public string ClientFullname{ get; set; } 
        public string ServiceName { get; set; }
        public decimal BasePrice { get; set; } 
        public double ClientLat { get; set; }  
        public double ClientLng { get; set; }
        public string ConnectionId { get; set; }
    }
}
