namespace CarGo
{
    public interface IMapService
    {
        /// <summary>
        /// Calculates the distance in kilometers between two geographic coordinates.
        /// </summary>
        /// <param name="lat1">Latitude of the first point.</param>
        /// <param name="lon1">Longitude of the first point.</param>
        /// <param name="lat2">Latitude of the second point.</param>
        /// <param name="lon2">Longitude of the second point.</param>
        /// <returns>The distance in kilometers.</returns>
        double CalculateDistance(double lat1, double lon1, double lat2, double lon2);
    }
}
