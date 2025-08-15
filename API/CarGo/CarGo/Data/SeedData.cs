using CarGo.Models.Domain;
using Microsoft.EntityFrameworkCore;

namespace CarGo.Data
{
    public class SeedData
    {
        public static void SeedServices(AppDbContext db)
        {
            if (!db.Services.Any()) {
                db.AddRange(
                    new Service
                    {
                        Name = "Standard Car Wash",
                        BasePrice = 120,
                        Description = """
                            This car wash service includes only washing with soap and water from the inside,
                            at a reasonable price, you can have a shiny look on the go!
                        """
                    },
                    new Service
                    {
                        Name = "Premium Car Wash",
                        BasePrice = 200,
                        Description = """
                            For a fair amount of money you will have a full washing job for your car, 
                            this bundle offers water, soap, and waxing for your car with additional interior wash.
                        """
                    },
                    new Service
                    {
                        Name = "Tire Checking",
                        BasePrice = 50,
                        Description = """
                            A provider will arrive at your current location with the required equipment to check
                            and fix your pressure.
                         """
                    },
                    new Service
                    {
                        Name = "Tire Changing",
                        BasePrice = 90,
                        Description = """
                            A service Provider will reach you and change your tire.
                        """
                    },
                    new Service
                    {
                        Name = "Battery Charging",
                        BasePrice = 70,
                        Description = """
                            If your battery dies, no worries, order a provider that will charge your battery and get going again!
                        """
                    },
                    new Service
                    {
                        Name = "Battery Changing",
                        BasePrice = 150,
                        Description = """
                            Change your battery on the go without the need to go to a car maintainance shop!
                        """
                    },
                    new Service
                    {
                        Name = "Water Checking",
                        BasePrice = 40,
                        Description = """
                            If your car heats up, order a service to fix the problem and don't waste anymore time!
                        """
                    },
                    new Service
                    {
                        Name = "Car Towing",
                        BasePrice = 900,
                        Description = """
                            Order a towing car to drop you to the nearest maintainance place.
                        """
                    }
                );
                db.SaveChanges();
            }
        }
    }
}
