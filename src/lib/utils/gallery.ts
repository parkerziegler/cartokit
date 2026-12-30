import BuildingFootprints from '#lib/assets/gallery/building-footprints.webp?w=256;512;768&enhanced';
import ClimateImpacts from '#lib/assets/gallery/climate-impacts.webp?w=256;512;768&enhanced';
import Earthquakes from '#lib/assets/gallery/earthquakes.webp?w=256;512;768&enhanced';
import Election2024 from '#lib/assets/gallery/election-2024.webp?w=256;512;768&enhanced';
import ElNino from '#lib/assets/gallery/el-nino.webp?w=256;512;768&enhanced';
import HurricanePaths from '#lib/assets/gallery/hurricane-paths.webp?w=256;512;768&enhanced';
import JapanPop from '#lib/assets/gallery/japan-pop.webp?w=256;512;768&enhanced';
import PowerPlants from '#lib/assets/gallery/power-plants.webp?w=256;512;768&enhanced';
import UrbanAreas from '#lib/assets/gallery/urban-areas.webp?w=256;512;768&enhanced';
import Wildfires from '#lib/assets/gallery/wildfires.webp?w=256;512;768&enhanced';
import type { GalleryItem } from '#lib/types/gallery.ts';

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'urban-areas',
    displayName: 'US Urban Areas',
    attribution: 'US Census Bureau',
    url: 'https://pub-7182966c1afe48d3949439f93d0d4223.r2.dev/urban-areas.json',
    src: UrbanAreas,
    type: 'Polygon',
    format: 'geojson'
  },
  {
    id: 'earthquakes',
    displayName: 'Magnitude 2.5+ Earthquakes in the Past 30 Days',
    attribution: 'USGS',
    url: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_month.geojson',
    src: Earthquakes,
    type: 'Point',
    format: 'geojson'
  },
  {
    id: 'climate-impacts',
    displayName: 'Climate Impact Regions',
    attribution: 'Climate Impact Lab, Carleton et al. 2022',
    url: 'https://pub-7182966c1afe48d3949439f93d0d4223.r2.dev/wapo-climate-impact-regions.json',
    src: ClimateImpacts,
    type: 'Polygon',
    format: 'geojson'
  },
  {
    id: 'power-plants',
    displayName: 'US Power Plants',
    attribution: 'US Energy Information Administration',
    url: 'https://pub-7182966c1afe48d3949439f93d0d4223.r2.dev/wapo-powerplants.json',
    src: PowerPlants,
    type: 'Point',
    format: 'geojson'
  },
  {
    id: 'building-footprints',
    displayName: 'Global Building Footprints',
    attribution: 'Google, Microsoft, and OpenStreetMap • Compiled by VIDA',
    url: 'https://data.source.coop/vida/google-microsoft-osm-open-buildings/pmtiles/goog_msft_osm.pmtiles',
    src: BuildingFootprints,
    type: 'Polygon',
    format: 'pmtiles'
  },
  {
    id: 'election-2024',
    displayName: '2024 Presidential Election Precinct-Level Returns',
    attribution: 'The New York Times',
    url: 'https://pub-7182966c1afe48d3949439f93d0d4223.r2.dev/election-2024.pmtiles',
    src: Election2024,
    type: 'Polygon',
    format: 'pmtiles'
  },
  {
    id: 'japan-pop',
    displayName: 'Japan Population, 2000-2020 in H3 Grid',
    attribution: 'UN Smart Maps Group',
    url: 'https://data.source.coop/smartmaps/h3ys-worldpop/jpn.pmtiles',
    src: JapanPop,
    type: 'Polygon',
    format: 'pmtiles'
  },
  {
    id: 'wildfires',
    displayName: '2025 Wildland Fire Perimeters',
    attribution: 'National Interagency Fire Center',
    url: 'https://pub-7182966c1afe48d3949439f93d0d4223.r2.dev/wildfires-2025.pmtiles',
    src: Wildfires,
    type: 'Polygon',
    format: 'pmtiles'
  },
  {
    id: 'hurricane-paths',
    displayName: 'Historical Atlantic Hurricane Paths',
    attribution: 'NOAA IBTrACS',
    url: 'https://data.source.coop/giswqs/opengeos/IBTrACS.NA.list.v04r01.lines.parquet',
    src: HurricanePaths,
    type: 'Line',
    format: 'geoparquet'
  },
  {
    id: 'el-nino-sst',
    displayName: 'El Niño Sea Surface Temperature Anomaly, December 28, 2026',
    attribution: 'NOAA NCEI',
    url: 'https://pub-7182966c1afe48d3949439f93d0d4223.r2.dev/el-nino-sst-2026-12-28.pmtiles',
    src: ElNino,
    type: 'Polygon',
    format: 'pmtiles'
  }
];
