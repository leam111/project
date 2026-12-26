import random
from itertools import product

# Colors in these groups come from your closet's "color" family
NEUTRALS = {"black", "white", "grey", "beige", "brown", "blue"}
LOUD = {"red", "pink", "orange", "yellow", "green", "teal", "purple", "multicolor"}


def generate_looks(items):
    """Every possible look: a top + a bottom + (shoes or no shoes)."""
    tops = [item for item in items if item["category"] == "top"]
    bottoms = [item for item in items if item["category"] == "bottom"]
    shoes = [item for item in items if item["category"] == "shoes"]

    # None means "no shoes", because shoes are optional in a look
    shoe_choices = shoes + [None]

    looks = []
    for top, bottom, shoe in product(tops, bottoms, shoe_choices):
        looks.append({"top": top, "bottom": bottom, "shoes": shoe})
    return looks


# ---------- small helpers ----------

def pieces_of(look):
    """The pieces in a look, without the empty shoes slot."""
    return [piece for piece in (look["top"], look["bottom"], look["shoes"]) if piece is not None]


def colors_of(look):
    """The color families of the pieces. Pieces with no color are skipped."""
    return [piece.get("color") for piece in pieces_of(look) if piece.get("color")]


def look_ids(look):
    return {piece["id"] for piece in pieces_of(look)}


# ---------- rules about colors ----------
# Each function says "how many times does this rule apply to this look?"

def count_neutrals(look):
    return sum(1 for color in colors_of(look) if color in NEUTRALS)


def one_statement(look):
    loud = [color for color in colors_of(look) if color in LOUD]
    return 1 if len(loud) == 1 else 0


def clashing(look):
    loud = {color for color in colors_of(look) if color in LOUD}
    return 1 if len(loud) >= 2 else 0


# The rules are DATA: a name, the points, and the function that counts.
RULES = [
    {"name": "neutral base", "points": 1, "count": count_neutrals},
    {"name": "one statement piece", "points": 2, "count": one_statement},
    {"name": "clashing colors", "points": -3, "count": clashing},
]

# Colors that suit each occasion, with their bonus points.
# The names here match the names in OCCASIONS in main.py.
OCCASION_COLORS = {
    "casual": {"blue": 1, "white": 1},
    "work": {"black": 1, "grey": 1, "beige": 1, "white": 1},
    "party": {"black": 1, "red": 1, "pink": 1, "purple": 2},
    "date night": {"black": 1, "red": 2, "pink": 2},
    "travel": {"blue": 1, "beige": 1, "white": 1, "black": 1},
    "formal": {"black": 2, "white": 1, "grey": 1},
    "business casual": {"black": 1, "grey": 1, "beige": 1, "white": 1, "blue": 1},
}

# Words in the note. If the note has one of "words" and the shoes' name
# has one of "shoe_words", the look gets the points.
NOTE_RULES = [
    {
        "name": "boots for the rain",
        "words": ["rain", "rainy", "wet", "storm"],
        "shoe_words": ["boot"],
        "points": 2,
    },
    {
        "name": "comfy shoes for walking",
        "words": ["comfy", "comfortable", "walk", "walking"],
        "shoe_words": ["sneaker", "flat", "loafer"],
        "points": 2,
    },
]


def score_look(look, occasion, note):
    """Returns (score, reasons) for one look."""
    score = 0
    reasons = []

    # 1. color rules
    for rule in RULES:
        count = rule["count"](look)
        if count:
            score += rule["points"] * count
            reasons.append(rule["name"])

    # 2. colors that suit the occasion
    wanted = OCCASION_COLORS.get(occasion, {})
    present = set(colors_of(look))
    for color, bonus in wanted.items():
        if color in present:
            score += bonus
            reasons.append(f"{color} suits {occasion}")

    # 3. words in the note
    text = (note or "").lower()
    shoe_name = look["shoes"]["name"].lower() if look["shoes"] else ""
    for rule in NOTE_RULES:
        asked = any(word in text for word in rule["words"])
        matches = any(word in shoe_name for word in rule["shoe_words"])
        if asked and matches:
            score += rule["points"]
            reasons.append(rule["name"])

    return score, reasons


def rank_looks(items, occasion, note):
    """All looks, best score first. Equal scores come in random order."""
    scored = []
    for look in generate_looks(items):
        score, reasons = score_look(look, occasion, note)
        scored.append({
            "look": look,
            "score": score,
            "reasons": reasons,
            "tiebreak": random.random(),
        })
    scored.sort(key=lambda entry: (entry["score"], entry["tiebreak"]), reverse=True)
    return scored


# ---------- choosing looks that are different from each other ----------

def pick_varied(ranked, how_many=3):
    """Walk down the ranking. Keep a look only if it shares at most
    `max_shared` pieces with every look we already kept.
    First we are strict (1 piece). If the closet is small and we still
    need more looks, we relax to 2 pieces (they still differ by one piece)."""
    chosen = []
    for max_shared in (1, 2):
        for entry in ranked:
            if len(chosen) == how_many:
                return chosen
            if any(entry is other for other in chosen):
                continue
            ids = look_ids(entry["look"])
            if all(len(ids & look_ids(other["look"])) <= max_shared for other in chosen):
                chosen.append(entry)
    return chosen


# ---------- words a person can read ----------

REASON_SENTENCES = {
    "neutral base": "Neutral pieces keep it easy to wear.",
    "one statement piece": "One bold color is the star.",
    "clashing colors": "The bright colors compete a little.",
    "boots for the rain": "Boots keep your feet dry.",
    "comfy shoes for walking": "Comfortable shoes for walking.",
}


def join_words(words):
    """['black', 'red'] -> 'black and red'"""
    if len(words) == 1:
        return words[0]
    return ", ".join(words[:-1]) + " and " + words[-1]


def reason_text(reasons):
    occasion_sentence = None
    note_sentences = []
    color_sentences = []
    suit_colors = []
    suit_occasion = ""

    for reason in reasons:
        if " suits " in reason:
            color, _, suit_occasion = reason.partition(" suits ")
            suit_colors.append(color)
        elif reason in ("boots for the rain", "comfy shoes for walking"):
            note_sentences.append(REASON_SENTENCES[reason])
        elif reason in REASON_SENTENCES:
            color_sentences.append(REASON_SENTENCES[reason])

    if suit_colors:
        verb = "works" if len(suit_colors) == 1 else "work"
        occasion_sentence = f"{join_words(suit_colors).capitalize()} {verb} for {suit_occasion}."

    sentences = ([occasion_sentence] if occasion_sentence else []) + note_sentences + color_sentences
    if not sentences:
        return "A simple, balanced look."
    return " ".join(sentences)


def title_for(look):
    colors = colors_of(look)
    loud = [color for color in colors if color in LOUD]
    if len(loud) == 1:
        return f"{loud[0].capitalize()} spotlight"
    if colors and all(color in NEUTRALS for color in colors):
        return "Easy neutrals"
    return "Mix and match"


# ---------- the one function the API calls ----------

def suggest_looks(items, occasion, note, how_many=3):
    """Returns (list of suggested looks, number of combinations checked)."""
    ranked = rank_looks(items, occasion, note)
    chosen = pick_varied(ranked, how_many)

    results = []
    for entry in chosen:
        results.append({
            "look": entry["look"],
            "score": entry["score"],
            "title": title_for(entry["look"]),
            "reason": reason_text(entry["reasons"]),
        })
    return results, len(ranked)