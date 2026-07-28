# Curated static content: women's-health world facts (UN / WHO style) and
# blog articles. Kept local so it works even when outbound internet is
# blocked by the network.

WOMEN_FACTS = [
    {
        "stat": "1 in 3",
        "text": "women worldwide have experienced physical or sexual violence in their lifetime.",
        "source": "UN Women",
    },
    {
        "stat": "800+",
        "text": "women die every day from preventable causes related to pregnancy and childbirth.",
        "source": "WHO",
    },
    {
        "stat": "500 million",
        "text": "people lack access to the menstrual products and facilities they need.",
        "source": "UNICEF",
    },
    {
        "stat": "2x",
        "text": "women are almost twice as likely as men to experience depression.",
        "source": "WHO",
    },
    {
        "stat": "10%",
        "text": "of women of reproductive age are affected by endometriosis \u2014 around 190 million globally.",
        "source": "WHO",
    },
    {
        "stat": "1 in 10",
        "text": "women live with PCOS, a leading cause of hormonal and fertility issues.",
        "source": "WHO",
    },
    {
        "stat": "70%",
        "text": "of the world's health and social-care workforce are women.",
        "source": "UN Women",
    },
    {
        "stat": "42%",
        "text": "of women cannot afford or access iron-rich diets, contributing to anaemia.",
        "source": "WHO",
    },
]

BLOGS = [
    {
        "id": 1,
        "category": "Nutrition",
        "title": "Iron-Rich Foods Every Woman Should Know",
        "excerpt": "Fatigue and low energy are often linked to iron. Here are simple, tasty ways to keep your levels healthy.",
        "cover": "#f2a1c0",
        "read_minutes": 4,
        "body": (
            "Iron deficiency is one of the most common nutritional gaps for women, "
            "especially during menstruation and pregnancy.\n\n"
            "Great sources include spinach, lentils, chickpeas, tofu, pumpkin seeds, "
            "and jaggery. Pair them with vitamin-C foods like lemon, oranges, or tomatoes "
            "to boost absorption.\n\n"
            "Tip: avoid tea or coffee right after meals, as they can reduce how much iron "
            "your body takes in. Small, consistent choices add up over time."
        ),
    },
    {
        "id": 2,
        "category": "Cycle Health",
        "title": "Understanding Your Menstrual Cycle Phases",
        "excerpt": "Your cycle is more than just your period. Learn the four phases and how they affect energy and mood.",
        "cover": "#e97ba6",
        "read_minutes": 5,
        "body": (
            "A typical cycle has four phases: menstrual, follicular, ovulation, and luteal.\n\n"
            "During the follicular phase energy often rises \u2014 a good time for higher-intensity "
            "activity. Around ovulation many feel most social and confident.\n\n"
            "In the luteal phase, focus on rest, magnesium-rich foods, and gentle movement to ease "
            "PMS symptoms. Tracking how you feel across phases helps you plan and be kinder to yourself."
        ),
    },
    {
        "id": 3,
        "category": "Hydration",
        "title": "Why Hydration Matters More During Your Period",
        "excerpt": "Water can ease cramps, bloating and headaches. Here's how much you really need.",
        "cover": "#4aa3df",
        "read_minutes": 3,
        "body": (
            "Staying hydrated helps reduce bloating and can ease menstrual cramps by improving "
            "circulation.\n\n"
            "Aim for around 2\u20132.5 litres a day, more if you're active or in a hot climate. "
            "Herbal teas, coconut water, and water-rich fruits like watermelon count too.\n\n"
            "A simple habit: keep a bottle nearby and sip regularly instead of waiting until you feel thirsty."
        ),
    },
    {
        "id": 4,
        "category": "Mental Wellbeing",
        "title": "Simple Daily Habits for Hormonal Balance",
        "excerpt": "Sleep, sunlight and stress all shape your hormones. Small routines make a big difference.",
        "cover": "#a9c58c",
        "read_minutes": 4,
        "body": (
            "Hormonal balance is influenced by sleep, stress, movement, and nutrition.\n\n"
            "Prioritise 7\u20139 hours of sleep, get morning sunlight to support your body clock, and add "
            "short walks after meals to steady blood sugar.\n\n"
            "Breathing exercises and journaling can lower stress hormones. Consistency matters more than "
            "perfection \u2014 pick one habit and build from there."
        ),
    },
    {
        "id": 5,
        "category": "Fitness",
        "title": "Movement That Works With Your Cycle",
        "excerpt": "Sync your workouts with your energy levels for better results and less burnout.",
        "cover": "#c9a988",
        "read_minutes": 4,
        "body": (
            "You don't have to push equally hard every day. Align movement with your cycle.\n\n"
            "Follicular and ovulation phases suit strength training and cardio. During menstruation and "
            "the late luteal phase, gentle yoga, stretching, and walking can feel better.\n\n"
            "Listening to your body reduces injury risk and keeps exercise sustainable and enjoyable."
        ),
    },
    {
        "id": 6,
        "category": "Preventive Care",
        "title": "Health Check-ups Women Shouldn't Skip",
        "excerpt": "From iron levels to screenings, a quick guide to staying ahead of your health.",
        "cover": "#dd5c8f",
        "read_minutes": 5,
        "body": (
            "Preventive care catches issues early. Consider regular checks for haemoglobin, thyroid, "
            "vitamin D, and blood pressure.\n\n"
            "Depending on age and guidance, screenings like cervical and breast checks are important. "
            "Talk to a trusted clinician about what's right for you.\n\n"
            "Keeping a simple health log \u2014 like the trackers in this app \u2014 makes these conversations easier."
        ),
    },
]


WELLNESS_TIPS = [
    "Start your day with a glass of water to kickstart hydration.",
    "Add a source of iron and vitamin C to one meal today.",
    "Take a 10-minute walk after eating to steady your energy.",
    "Aim for 7\u20139 hours of sleep \u2014 your hormones will thank you.",
    "Try 5 minutes of deep breathing to lower stress today.",
    "Include a handful of nuts or seeds for healthy fats.",
    "Stretch for a few minutes to ease tension and improve circulation.",
    "Note how you feel today \u2014 tracking builds self-awareness.",
    "Swap one sugary drink for water or herbal tea.",
    "Get some morning sunlight to support your body clock.",
    "Be gentle with yourself during your luteal phase \u2014 rest is productive.",
    "Add leafy greens to boost folate and fiber.",
]


def get_blog(blog_id):
    for b in BLOGS:
        if b["id"] == blog_id:
            return b
    return None
