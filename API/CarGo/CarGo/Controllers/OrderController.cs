using CarGo.Data;
using CarGo.Models.Domain;
using CarGo.Models.DTO;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Reflection.Metadata.Ecma335;

namespace CarGo.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly IMapService _mapService;
        private readonly AppDbContext _appDbContext;
        private readonly IEmailSender _emailSender;

        public OrderController(IMapService mapService, AppDbContext appDbContext, IEmailSender emailSender)
        {
            _mapService = mapService;
            _appDbContext = appDbContext;
            _emailSender = emailSender;
        }

        [HttpPost("create")]
        public async Task<IActionResult> CreateOrder([FromBody] OrderDTO orderDto)
        {
            if (orderDto == null)
            {
                return BadRequest("Order data is null.");
            }

            var client = await _appDbContext.Users.FindAsync(orderDto.ClientId);
            var service = await _appDbContext.Services.FindAsync(orderDto.ServiceId);

            if (client == null || service == null)
            {
                return NotFound("Client or service not found.");
            }

            var order = new Order
            {
                ClientId = orderDto.ClientId,
                ServiceId = orderDto.ServiceId,
                OrderDate = orderDto.OrderDate,
                Status = orderDto.Status,
                ClientLat = orderDto.ClientLat,
                ClientLng = orderDto.ClientLng,
                TotalPrice = orderDto.TotalPrice
            };

            _appDbContext.Orders.Add(order);
            await _appDbContext.SaveChangesAsync();

            // Create response DTO
            var responseDto = new OrderResponseDto
            {
                OrderId = order.OrderId,
                ClientId = order.ClientId,
                ClientFullName = client.FullName,
                ServiceId = order.ServiceId,
                Status = order.Status,
                TotalPrice = order.TotalPrice,
                OrderDate = order.OrderDate,
                ClientLat = order.ClientLat,
                ClientLng = order.ClientLng
            };

            return Ok(responseDto);
        }

        [HttpGet("PendingOrders")]
        public async Task<IActionResult> GetAllPendingOrders()
        {
            var pendingOrders = await _appDbContext.Orders
                .Where(o => o.Status == "Pending")
                .Join(
                    _appDbContext.Users,
                    order => order.ClientId,
                    client => client.Id,
                    (order, client) => new { order, client }
                )
                .Join(
                    _appDbContext.Services,
                    combined => combined.order.ServiceId,
                    service => service.ServiceId,
                    (combined, service) => new PendingOrdersDto
                    {
                        OrderId = combined.order.OrderId,
                        ClientFullname = combined.client.FullName,
                        ServiceName = service.Name,
                        BasePrice = service.BasePrice,
                        ClientLat = combined.order.ClientLat,
                        ClientLng = combined.order.ClientLng,
                        ConnectionId = combined.client.ConnectionId
                    }
                )
                .ToListAsync();

            return Ok(pendingOrders);
        }

        [HttpPut("order/{orderId}/activate")]
        public async Task<IActionResult> ActivateOrder(
            int orderId,
            [FromQuery] double providerLat,
            [FromQuery] double providerLng,
            [FromQuery] string serviceProviderId)
        {
            var order = await _appDbContext.Orders.FindAsync(orderId);

            if (order == null)
            {
                return NotFound("Order not found");
            }

            if (order.Status == "Active")
            {
                return BadRequest("Order is already active");
            }

            order.ServiceProviderId = serviceProviderId; // Assign provider to the order
            order.Status = "Active"; // Update status

            // Calculate distance using provided lat/lng
            double distance = order.CalculateDistance(order.ClientLat, order.ClientLng, providerLat, providerLng);
            decimal totalPrice = order.CalculateTotalPrice(distance, order.TotalPrice);

            // Set updated price and save the changes
            order.TotalPrice = totalPrice;

            await _appDbContext.SaveChangesAsync();

            return Ok(order); // Return updated order as a response
        }

        [HttpPut("order/{orderId}/UpdateStatus")]
        public async Task<IActionResult> OrderInProgress(int orderId, [FromBody] string orderStatus)
        {
            var order = await _appDbContext.Orders.FindAsync(orderId);

            if (order == null)
            {
                return BadRequest("Something went wrong!");
            }

            order.Status = orderStatus;
            await _appDbContext.SaveChangesAsync();

            if(order.Status == "Completed")
            {
                var client = await _appDbContext.Users.Where(u => u.Id == order.ClientId).FirstOrDefaultAsync();
                
                var clientEmail = client?.Email ?? string.Empty;

                await _emailSender.SendOrderConfirmationAsync(clientEmail);
            }

            return Ok(order);
        }


        [HttpGet("provider/{providerId}")]
        public IActionResult GetOrdersForProvider(string providerId)
        {
            // Fetch orders where the provider matches and the status is not pending
            var orders = _appDbContext.Orders
                .Where(o => o.ServiceProviderId == providerId && o.Status.Equals("Completed"))
                .OrderByDescending(o => o.OrderDate)
                .ToList();

            // If no orders are found, return a 404 response
            if (!orders.Any())
            {
                return NotFound(new { message = "No completed orders found for this provider." });
            }

            // Return the orders as an HTTP 200 response
            return Ok(orders);
        }


        [HttpGet("total-earnings/{ProviderId}")]
        public async Task<IActionResult> GetTotalEarnings(string ProviderId)
        {
            var totalPrice = _appDbContext.Orders
                 .Where(o => o.ServiceProviderId == ProviderId)
                 .Sum(o => o.TotalPrice);

            try
            {
                return Ok(totalPrice);
            }
            catch(Exception ex) 
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("client/{clientId}")]
        public IActionResult GetOrdersForClient(string clientId)
        {
            var orders = _appDbContext.Orders
                .Where(o => o.ClientId == clientId)
                .OrderByDescending(o => o.OrderDate)
                .ToList();

            if (orders.Count == 0)
            {
                return NotFound(new { message = "No orders found for this client" });
            }

            return Ok(orders);
        }

        // Rename this method to avoid conflict with the other UpdateOrderStatus
        //[HttpPut("update-status-provider/{orderId}")]
        //[Authorize]
        //public async Task<IActionResult> UpdateOrderStatusForProvider(int orderId, [FromQuery] string newStatus)
        //{
        //    try
        //    {
        //        var order = await _appDbContext.Orders.FindAsync(orderId);
        //        if (order == null)
        //        {
        //            return NotFound(new { message = "Order not found" });
        //        }

        //        order.Status = newStatus;
        //        _appDbContext.Orders.Update(order);
        //        await _appDbContext.SaveChangesAsync();

        //        return Ok(new { message = "Order status updated" });
        //    }
        //    catch (Exception ex)
        //    {
        //        return StatusCode(500, new { message = "An error occurred while updating order status", error = ex.Message });
        //    }
        //}

        //[HttpGet("earnings")]
        //public async Task<IActionResult> GetEarnings()
        //{
        //    var serviceProvider = await _appDbContext.Users.FirstOrDefaultAsync(sp => sp.UserName == User.Identity.Name);

        //    if (serviceProvider == null)
        //    {
        //        return NotFound("Service Provider not found.");
        //    }

        //    var totalEarnings = await _appDbContext.Orders
        //        .Where(order => order.ServiceProviderId == serviceProvider.Id && order.Status == "Completed")
        //        .SumAsync(order => order.TotalPrice); // Use TotalPrice instead of Price

        //    return Ok(totalEarnings);
        //}

        //// Update the method name here as well
        //[HttpPut("update-status/{orderId}")]
        //public async Task<IActionResult> UpdateOrderStatusAndEarnings(int orderId, [FromQuery] string newStatus)
        //{
        //    var order = await _appDbContext.Orders.FindAsync(orderId);
        //    if (order == null)
        //    {
        //        return NotFound();
        //    }

        //    order.Status = newStatus;

        //    // If the order is marked as "Completed", update the service provider earnings
        //    if (newStatus == "Completed")
        //    {
        //        var serviceProvider = await _appDbContext.Users.FindAsync(order.ServiceProviderId);

        //        // Modify TotalEarnings using a method in the User class
        //        if (serviceProvider != null)
        //        {
        //            serviceProvider.AddEarnings((double)order.TotalPrice); // Use method to add earnings
        //            _appDbContext.Update(serviceProvider);
        //        }
        //    }

        //    await _appDbContext.SaveChangesAsync();
        //    return NoContent();
        //}

        [HttpGet("pending")]
        public IActionResult GetPendingOrders()
        {
            var pendingOrders = _appDbContext.Orders
                .Where(o => o.Status == "Pending") // Fetch only orders with "Pending" status
                .OrderBy(o => o.OrderDate) // You can add additional ordering or filtering
                .ToList();

            if (pendingOrders.Count == 0)
            {
                return NotFound(new { message = "No pending orders found." });
            }

            return Ok(pendingOrders);  // Return the list of pending orders
        }
    }
}
