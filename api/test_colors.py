import pytest

from main import color_family


# Each of the 13 swatches in the color picker must land in its OWN family.
# If someone changes the color rules later, this test tells us right away.
SWATCHES = [
    ("#141414", "black"),
    ("#fafafa", "white"),
    ("#9aa0a6", "grey"),
    ("#d8c8ac", "beige"),
    ("#7b4f2c", "brown"),
    ("#d32f2f", "red"),
    ("#f4a6c6", "pink"),
    ("#fb8c00", "orange"),
    ("#fdd835", "yellow"),
    ("#43a047", "green"),
    ("#26c6c6", "teal"),
    ("#1e88e5", "blue"),
    ("#8e5bd9", "purple"),
]


@pytest.mark.parametrize("hex_value, expected", SWATCHES)
def test_swatch_maps_to_its_own_family(hex_value, expected):
    assert color_family(hex_value) == expected


# The bugs we fixed on 2026-12-26. These tests make sure they stay fixed.
BUG_FIXES = [
    ("#381c27", "red"),   # burgundy jacket used to be "pink"
    ("#761e1e", "red"),   # dark red
    ("#cf607b", "pink"),  # a real pink jacket must stay pink
]


@pytest.mark.parametrize("hex_value, expected", BUG_FIXES)
def test_dark_reds_are_not_pink(hex_value, expected):
    assert color_family(hex_value) == expected