using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Threading.Tasks.Dataflow;

namespace CarGo.Models.Domain
{
    public class Order
    {
        [Key]
        public int OrderId { get; set; }

        [ForeignKey("Client")]
        public string ClientId { get; set; }
        public User Client { get; set; }

        [ForeignKey("ServiceProvider")]
        public string? ServiceProviderId { get; set; }
        public User ServiceProvider { get; set; }

        [ForeignKey("Service")] 
        public int ServiceId { get; set; }
        public Service Service { get; set; }

        public DateTime OrderDate { get; set; }

        public string Status { get; set; } = "Pending";

        public double ClientLat { get; set; }
        public double ClientLng { get; set; }

        public double ProviderLat { get; set; }
        public double ProviderLng { get; set; }

        // New field for price
        public decimal TotalPrice { get; set; } 

        public double CalculateDistance(double lat1, double lng1, double lat2, double lng2)
        {
            const double RadiusOfEarth = 6371;

            double lat1Rad = ToRadians(lat1);
            double lng1Rad = ToRadians(lng1);
            double lat2Rad = ToRadians(lat2);
            double lng2Rad = ToRadians(lng2);

            double diffLat = lat2Rad - lat1Rad;
            double diffLon = lng2Rad - lng1Rad;

            double a = Math.Pow(Math.Sin(diffLat / 2), 2) +
              Math.Cos(lat1Rad) * Math.Cos(lat2Rad) *
              Math.Pow(Math.Sin(diffLon / 2), 2);

            double c = 2 * Math.Asin(Math.Sqrt(a));

            return RadiusOfEarth * c; // Distance in kilometers
        }

        public decimal CalculateTotalPrice(double distance, decimal serviceBasePrice)
        {
            decimal distancePrice = (decimal)distance * 10m; // example distance multiplier
            return serviceBasePrice + distancePrice;
        }

        // You can optionally add a method that updates the total price based on the service.
        public void UpdateTotalPrice(double distance, decimal serviceBasePrice)
        {
            TotalPrice = CalculateTotalPrice(distance, serviceBasePrice);
        }

        private double ToRadians(double degrees)
        {
            return degrees * (Math.PI / 180);
        }
    }
}
