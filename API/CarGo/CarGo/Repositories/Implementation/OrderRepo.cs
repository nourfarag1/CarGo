using CarGo.Data;
using CarGo.Models.Domain;
using Microsoft.EntityFrameworkCore;

namespace CarGo.Repositories.Implementation
{
    public class OrderRepo
    {
        private readonly AppDbContext _context;

        public OrderRepo(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Order>> GetOrdersByClientAsync(string clientId)
        {
            //linq
            return await _context.Orders.Where(o => o.ClientId == clientId).ToListAsync();
        }

        public async Task<List<Order>> GetOrdersByServiceProviderAsync(string serviceProviderId)
        {
            return await _context.Orders
                .Where(o => o.ServiceProviderId == serviceProviderId)
                .ToListAsync();
        }

        public async Task AddOrderAsync(Order order)
        {
            await _context.Orders.AddAsync(order);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateOrderStatusAsync(int orderId, string status)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order != null)
            {
                order.Status = status;
                await _context.SaveChangesAsync();
            }
        }
    }
}
