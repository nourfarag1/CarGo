using System.ComponentModel.DataAnnotations;

namespace CarGo.Models.Domain
{
    public class Service
    {
        [Key]
        public int ServiceId { get; set; }

        public string Name { get; set; }

        public string Description { get; set; }

        public decimal BasePrice { get; set; }

        public ICollection<Order> Orders { get; set; }
    }
}
