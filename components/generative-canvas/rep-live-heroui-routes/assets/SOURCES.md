# Flight paths

Country labels and borders use [Natural Earth cultural vectors](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/). The local `context.json` retains only line coordinates from [administrative boundary lines](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_boundary_lines_land.geojson) and NAME, LABEL_X, LABEL_Y and LABELRANK from [country features](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson). These generalized lines are for small display scales.

- [Natural Earth 1:110m physical vectors](https://www.naturalearthdata.com/downloads/110m-physical-vectors/). The public domain [land GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson) is included without geometry edits. [Terms of use](https://www.naturalearthdata.com/about/terms-of-use/).
- [OurAirports public domain data](https://ourairports.com/data/). Eight large airports were selected from [airports.csv](https://davidmegginson.github.io/ourairports-data/airports.csv) by their IATA codes on 2026-12-31 UTC. Coordinates are longitude, latitude in degrees. Short city names omit explanatory parentheses.
- Routes are examples joining known airports. Great-circle length uses a mean Earth radius of 6,371 km. It does not measure the length of an actual flight. No schedules, seat counts or traffic are inferred.
- [D3 geographic projections](https://github.com/d3/d3-geo) 3.1.2. The package license accompanies the component.
