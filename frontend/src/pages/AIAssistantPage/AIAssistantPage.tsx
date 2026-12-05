import MainLayout from "../../layouts/MainLayout";
import AIChat from "../../components/organisms/AIChat/AIChat";
import styles from "./AIAssistantPage.module.css";

const AIAssistantPage = () => {
  return (
    <MainLayout>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>AI Assistant</h1>
          <p className={styles.subtitle}>Add, update or look up products and customers by typing or speaking.</p>
        </header>

        <div className={styles.chatWrapper}>
          <AIChat />
        </div>
      </div>
    </MainLayout>
  );
};

export default AIAssistantPage;
