// Every part in place, for preview only. Do not print this file.
// Coordinate convention: see the header of params.scad (Z up, camera looks along -Y).
include <params.scad>
use <base.scad>
use <seed_tray.scad>
use <perch.scad>
use <electronics_box.scad>
use <box_lid.scad>
use <usb_plug.scad>
use <house.scad>
use <roof_front.scad>
use <roof_back.scad>

show_components = false;   // draw the electronics inside the box (use with show_house = false)
show_house = true;         // false: hides the house and the roof, shows the box

// Colours: PETG filament colours suggested for each printed part, and the bought parts.
colour_stone = "#8c8f8e";      // base
colour_wood = "#d9b98a";       // seed tray
colour_perch = "#7a4a28";      // perch
colour_falu_red = "#9c2f22";   // house
colour_roof = "#34383d";       // roof halves
colour_white = "#f1ede4";      // box, lid, USB plug
colour_glass = [0.7, 0.85, 0.95, 0.5];
colour_solar = "#1c2a4a";

assembly();

module assembly() {
    color(colour_stone) base_in_place();
    color(colour_wood) seed_tray_in_place();
    color(colour_perch) perch_in_place();
    color(colour_white) electronics_box_in_place();
    color(colour_white) box_lid_in_place();
    color(colour_white) usb_plug_in_place();
    color(colour_glass) window_pane_in_place();
    if (show_components) color("Tomato") components_in_place();
    if (show_house) {
        color(colour_falu_red) house_in_place();
        color(colour_roof) roof_front_in_place();
        color(colour_roof) roof_back_in_place();
        color(colour_solar) solar_panel_in_place();
    }
}
