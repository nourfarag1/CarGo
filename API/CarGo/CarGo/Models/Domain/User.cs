using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;
using System.Diagnostics.CodeAnalysis;

namespace CarGo.Models.Domain
{
    public class User : IdentityUser
    {
        public string FullName { get; set; }

        [AllowNull]
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }

        public string VerificationCode { get; set; }

        public DateTime? VerificationCodeExpiration { get; set; }

        public bool IsEmailVerified { get; set; }

        public string? ConnectionId { get; set; }

        
        //navigation properties
        // Collection of orders for clients
        public ICollection<Order> ClientOrders { get; set; }

        // Collection of orders for service providers
        public ICollection<Order> ProviderOrders { get; set; }

        // Total Earnings for a provider
        public double TotalEarnings { get; set; }

        public void AddEarnings(double earnings)
    {
        TotalEarnings += earnings;
    }

        // Add property for total spent in the case of client orders, optional
        public double TotalSpent
        {
            //linq
            get
            {
                return ClientOrders?.Sum(order => (double)order.TotalPrice) ?? 0;
            }
        }
    }
}
