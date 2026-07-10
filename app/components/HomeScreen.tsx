type SupportPath = "Teacher" | "Counselor" | "Athletics";

type HomeScreenProps = {
  onSelect: (path: SupportPath) => void;
};

const guides = [
  {
    path: "Teacher" as const,
    icon: "🎬",
    name: "Coach Ray & Coach Katy",
    role: "Teacher Guides",
    message: "Help me understand, organize my thoughts, or ask my teacher.",
  },
  {
    path: "Counselor" as const,
    icon: "❤️",
    name: "Ms. Jill",
    role: "Counselor Guide",
    message: "Help me express how I feel and connect with student support.",
  },
  {
    path: "Athletics" as const,
    icon: "🏆",
    name: "Coach Marty",
    role: "Athletics Guide",
    message: "Help me handle pressure, leadership, teamwork, or talk to my coach.",
  },
];

export default function HomeScreen({ onSelect }: HomeScreenProps) {
  return (
    <>
      <div className="pill">🛡 RSA • Your Support Team</div>

      <h1 className="h1" style={{ marginTop: 18 }}>
        Who can help you today?
      </h1>

      <p className="sub">
        Choose the support that fits what you are going through right now.
      </p>

      <div
        style={{
          display: "grid",
          gap: 14,
          marginTop: 24,
        }}
      >
        {guides.map((guide) => (
          <button
            key={guide.path}
            className="btn"
            type="button"
            onClick={() => onSelect(guide.path)}
            style={{
              padding: 20,
              textAlign: "left",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  fontSize: 30,
                  lineHeight: 1,
                }}
              >
                {guide.icon}
              </span>

              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  {guide.name}
                </div>

                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    marginTop: 3,
                  }}
                >
                  {guide.role}
                </div>

                <div
                  className="sub"
                  style={{
                    marginTop: 8,
                    lineHeight: 1.5,
                  }}
                >
                  {guide.message}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <p
        className="sub"
        style={{
          marginTop: 20,
          textAlign: "center",
        }}
      >
        Your RSA Team helps you find the words to connect with a real person.
      </p>
    </>
  );
}

export type { SupportPath };