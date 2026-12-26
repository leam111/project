import pytest

from llm_stylist import check_looks


# A small fake closet, like the one the server would load for ONE user.
# (In the real app this list comes from the database.)
ITEMS = [
    {"id": 1, "category": "top", "name": "white tee", "color": "white"},
    {"id": 2, "category": "bottom", "name": "blue jeans", "color": "blue"},
    {"id": 3, "category": "shoes", "name": "white sneakers", "color": "white"},
    {"id": 4, "category": "top", "name": "black shirt", "color": "black"},
    {"id": 5, "category": "top", "name": "pink sweater", "color": "pink"},
    {"id": 6, "category": "bottom", "name": "black skirt", "color": "black"},
]


def look(top, bottom, shoes="", title="A look", reason="because"):
    """Builds one look the way Gemini would send it back (a dict)."""
    return {
        "top_id": top,
        "bottom_id": bottom,
        "shoes_id": shoes,
        "title": title,
        "reason": reason,
    }


# ---------- good looks are kept ----------

def test_valid_look_with_shoes_is_kept():
    result = check_looks([look(1, 2, 3)], ITEMS)
    assert len(result) == 1
    assert result[0]["top"]["id"] == 1
    assert result[0]["bottom"]["id"] == 2
    assert result[0]["shoes"]["id"] == 3


def test_valid_look_without_shoes_is_kept():
    result = check_looks([look(1, 2, "")], ITEMS)
    assert len(result) == 1
    assert result[0]["shoes"] is None


def test_ids_sent_as_text_still_work():
    # the AI may send "1" instead of 1
    result = check_looks([look("1", "2", "3")], ITEMS)
    assert len(result) == 1


# ---------- invented pieces are thrown away ----------

def test_fake_top_id_is_thrown_away():
    assert check_looks([look(999, 2, 3)], ITEMS) == []


def test_fake_bottom_id_is_thrown_away():
    assert check_looks([look(1, 999, 3)], ITEMS) == []


def test_fake_shoes_id_throws_away_the_whole_look():
    assert check_looks([look(1, 2, 999)], ITEMS) == []


@pytest.mark.parametrize("bad_id", ["", "abc", "1; drop table closet;--", None])
def test_garbage_ids_are_thrown_away(bad_id):
    assert check_looks([look(bad_id, 2, 3)], ITEMS) == []


# ---------- right piece, wrong place ----------

def test_a_shoe_cannot_be_used_as_a_top():
    assert check_looks([look(3, 2, "")], ITEMS) == []


def test_a_top_cannot_be_used_as_a_bottom():
    assert check_looks([look(4, 1, "")], ITEMS) == []


def test_top_and_bottom_swapped_is_refused():
    assert check_looks([look(2, 1, "")], ITEMS) == []


def test_a_top_in_the_shoes_slot_is_refused():
    assert check_looks([look(1, 2, 4)], ITEMS) == []


# ---------- the list as a whole ----------

def test_duplicate_looks_are_removed():
    result = check_looks([look(1, 2, 3), look(1, 2, 3)], ITEMS)
    assert len(result) == 1


def test_only_three_looks_are_returned():
    many = [look(t, b) for t in (1, 4, 5) for b in (2, 6)]  # 6 different looks
    assert len(many) == 6
    assert len(check_looks(many, ITEMS)) == 3


def test_a_mixed_list_keeps_only_the_good_look():
    mixed = [
        look(999, 2, 3),   # invented top
        look(1, 2, 3),     # good
        look(3, 2, ""),    # a shoe as a top
    ]
    result = check_looks(mixed, ITEMS)
    assert len(result) == 1
    assert result[0]["top"]["id"] == 1


# ---------- titles ----------

def test_empty_title_gets_a_default():
    result = check_looks([look(1, 2, "", title="")], ITEMS)
    assert result[0]["title"] == "Today's look"


def test_long_title_is_cut_to_40_characters():
    result = check_looks([look(1, 2, "", title="x" * 100)], ITEMS)
    assert len(result[0]["title"]) == 40