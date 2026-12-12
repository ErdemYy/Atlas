# Küre Motoru

WGS84 enlem-boylam bilgisi x=cos(lat)cos(lon), y=sin(lat), z=−cos(lat)sin(lon) ile Three.js birim küresine dönüşür. Picking, küreyle ray kesişimini ters dönüşümle sınır poligonlarına uygular. Marker kesişimi öndeyse marker kazanır. Natural Earth sınırları küresel interpolasyonla çizilir. 2D, WebGL başlatma veya context loss hatalarında devreye girer. Sahne görünmezken çizim durur, ayrılırken GPU kaynakları serbest bırakılır.
