// Echoes the points the Python scripts need, as JSON. Run: openscad -o out.echo points.scad
include <../src/params.scad>
hang = [0, ridge_y - ridge_cap / 2 * cos(roof_tilt), ridge_z + roof_thickness / cos(roof_tilt) + ridge_cap / 2 * sin(roof_tilt)];
echo(str("POINTS={",
    "\"hang\": ", hang, ", ",
    "\"lens\": ", [0, camera_y, camera_z], ", ",
    "\"perch\": ", [0, perch_y, perch_top_z], ", ",
    "\"perch_inner_length\": ", perch_inner_length, ", ",
    "\"perch_d\": ", perch_d, ", ",
    "\"hfov\": ", camera_hfov, ", \"vfov\": ", camera_vfov, ", \"diag_fov\": ", camera_fov_diagonal, ", ",
    "\"camera_tilt\": ", camera_tilt, ", ",
    "\"seed_area\": ", [[-tray_out_x + tray_wall, tray_front_y + tray_wall], [tray_out_x - tray_wall, trough_back_y - tray_wall]], ", ",
    "\"tray_floor\": ", tray_floor, ", ",
    "\"ridge_y\": ", ridge_y,
    "}"));
