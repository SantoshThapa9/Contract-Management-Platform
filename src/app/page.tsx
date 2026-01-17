import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.hero}>
          <h1 className={styles.title}>Contract Management Platform</h1>
          <p className={styles.description}>
            Create reusable contract templates, manage contracts through their
            lifecycle, and track status from creation to signing.
          </p>
        </div>

        <div className={styles.features}>
          <div className={styles.featureCard}>
            <h2>Blueprints</h2>
            <p>Create reusable contract templates with customizable fields</p>
            <Link href="/blueprints" className={styles.cardLink}>
              Manage Blueprints →
            </Link>
          </div>

          <div className={styles.featureCard}>
            <h2>Contracts</h2>
            <p>Generate contracts from blueprints and manage their lifecycle</p>
            <Link href="/contracts" className={styles.cardLink}>
              View Contracts →
            </Link>
          </div>
        </div>

        <div className={styles.quickActions}>
          <Link href="/blueprints/new" className={styles.primaryButton}>
            Create New Blueprint
          </Link>
          <Link href="/contracts" className={styles.secondaryButton}>
            View All Contracts
          </Link>
        </div>


      </main>
      <footer className={styles.footer}>
        <p>
          Created by   <a
            href="https://www.santoshthapa.xyz/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Santosh Thapa.
          </a>

        </p>
      </footer>
    </div>
  );
}
