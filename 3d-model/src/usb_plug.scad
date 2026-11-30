// Plug for the USB-C access hole on the right wall of the box.
// Pull the tab to open it and recharge the battery from a USB-C charger.
// Printed flange down. No support needed.
include <params.scad>
use <helpers.scad>

usb_plug();

module usb_plug() {
    linear_extrude(height = usb_plug_flange_thickness) hull() {
        rounded_rect(usb_plug_flange_size, usb_hole_radius + usb_plug_flange);
        translate([usb_plug_flange_size[0] / 2 + usb_plug_tab / 2, 0])
            circle(d = usb_plug_flange_size[1] / 2);
    }
    translate([0, 0, usb_plug_flange_thickness - 0.01]) linear_extrude(height = box_wall + 0.01)
        rounded_rect(usb_hole_size - [2, 2] * usb_plug_fit, usb_hole_radius - usb_plug_fit);
}
