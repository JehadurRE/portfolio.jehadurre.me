import { liveSnapshot } from "@/content/live-snapshot";
import styles from "./GithubActivityShowcase.module.css";

const registryLabels: Record<string, string> = {
  npm: "npm",
  "pub.dev": "pub.dev",
  pypi: "PyPI",
  vscode: "VS Code",
  "chrome-web-store": "Chrome Web Store",
};

export function GithubActivityShowcase() {
  const { github, packages, credly, devto, syncedAt } = liveSnapshot;
  // Show the latest 35 weeks (245 days) cleanly on desktop and scrollable on mobile
  const recentDays = github.contributionDays.slice(-245);
  const weeks: Array<typeof recentDays> = [];
  for (let i = 0; i < recentDays.length; i += 7) {
    weeks.push(recentDays.slice(i, i + 7));
  }

  return (
    <div className={styles.showcase}>
      <div className={styles.telemetryGrid} aria-label="Live open-source metrics">
        <div className={styles.metricCard}>
          <span className={styles.metricValue}>
            {github.contributionsLastYear.toLocaleString("en-US")}
          </span>
          <span className={styles.metricLabel}>GitHub contributions (12m)</span>
        </div>
        <div className={styles.metricCard}>
          <span className={styles.metricValue}>{github.publicRepos}</span>
          <span className={styles.metricLabel}>Public repositories</span>
        </div>
        <div className={styles.metricCard}>
          <span className={styles.metricValue}>{packages.length}</span>
          <span className={styles.metricLabel}>Published packages & extensions</span>
        </div>
        <div className={styles.metricCard}>
          <span className={styles.metricValue}>{credly.badges.length}</span>
          <span className={styles.metricLabel}>Verified Credly badges</span>
        </div>
        <div className={styles.metricCard}>
          <span className={styles.metricValue}>{devto.articles.length}</span>
          <span className={styles.metricLabel}>DEV Community articles</span>
        </div>
      </div>

      {weeks.length > 0 ? (
        <div className={styles.heatmapPanel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>Open-source contribution pulse</h3>
              <p>
                Automated snapshot from GitHub (@{github.username}), synced {syncedAt}.
              </p>
            </div>
            <div className={styles.legend} aria-hidden="true">
              <span>Less</span>
              <span className={styles.cell} data-level="0" />
              <span className={styles.cell} data-level="1" />
              <span className={styles.cell} data-level="2" />
              <span className={styles.cell} data-level="3" />
              <span className={styles.cell} data-level="4" />
              <span>More</span>
            </div>
          </div>

          <div
            aria-label={`GitHub contribution heatmap showing ${github.contributionsLastYear} contributions over the past year`}
            className={styles.heatmapScroll}
            role="img"
          >
            <div className={styles.heatmapGrid}>
              {weeks.map((week, weekIndex) => (
                <div className={styles.weekColumn} key={week[0]?.date ?? weekIndex}>
                  {week.map((day) => (
                    <span
                      className={styles.cell}
                      data-level={day.level}
                      key={day.date}
                      title={`${day.date}: ${day.count} contribution${day.count === 1 ? "" : "s"}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <div className={styles.packagesPanel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>Published packages & marketplace extensions</h3>
            <p>
              Installable software maintained across npm, pub.dev, PyPI, Visual Studio
              Marketplace, and Chrome Web Store.
            </p>
          </div>
          <a
            className={styles.profileLink}
            href="https://github.com/JehadurRE"
            rel="noreferrer noopener"
            target="_blank"
          >
            Explore GitHub profile (external)
          </a>
        </div>

        <ul className={styles.packageGrid} aria-label="Published packages">
          {packages.map((pkg) => (
            <li className={styles.packageCard} key={`${pkg.registry}:${pkg.name}`}>
              <div className={styles.packageMeta}>
                <span className={styles.registryBadge} data-registry={pkg.registry}>
                  {registryLabels[pkg.registry] ?? pkg.registry}
                </span>
                <span className={styles.versionTag}>v{pkg.version}</span>
              </div>
              <a
                className={styles.packageName}
                href={pkg.url}
                rel="noreferrer noopener"
                target="_blank"
              >
                {pkg.name}
                <span className={styles.srNote}> (external)</span>
              </a>
              <p className={styles.packageDesc}>{pkg.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
