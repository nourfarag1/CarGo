namespace CarGo.Models.DTO
{
    public class OrderDTO
    {
        public string ClientId { get; set; }
        public int ServiceId { get; set; }
        public DateTime OrderDate { get; set; }
        public string Status { get; set; } = "Pending";
        public double ClientLat { get; set; }
        public double ClientLng { get; set; }
        public decimal TotalPrice { get; set; }
    }


}
