# Product image credits

There is no third-party photography in this repository.

Every file in `client/public/images/products/` is a render of RUNNER's own procedural 3D
sneaker, the same model the store shows in its interactive viewer
(`client/src/components/three/ShoeModel.jsx`). The renders were captured headlessly through
`client/render.html`, one per colourway, at 1000x1000 on a `#0B0B0B` studio background, then
downscaled to 900x900 (and 460x460 thumbnails). The colourway's hex is the model's body colour,
so the swatch and the picture can never disagree.

Regenerate them with:

    npm --prefix client run build
    python3 -m http.server 5190 --directory client/dist &
    # for each row of server/scripts/catalogue.js colours:
    google-chrome --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader \
      --window-size=1000,1000 --virtual-time-budget=7000 \
      --screenshot=client/public/images/products/<slug>-<i>.png \
      'http://localhost:5190/render.html?accent=%23FF5A1F&body=%23RRGGBB&cam=1.4,0.8,4.2&spin=-0.6'

No licence applies because nothing is licensed in: the geometry and the lighting are defined in
this repository.
