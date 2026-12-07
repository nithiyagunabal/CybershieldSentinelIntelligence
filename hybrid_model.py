import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

# ==========================================================
# LABEL MAPPING (3-CLASS)
# ==========================================================

def map_labels(x):
    if x == 'normal':
        return 0   # Normal
    elif x in ['neptune', 'smurf', 'teardrop', 'back', 'land']:
        return 2   # Malicious
    else:
        return 1   # Suspicious

# ==========================================================
# HYBRID MODEL
# ==========================================================

class HybridSentinel:
    def __init__(self):
        self.iso_forest = IsolationForest(
            n_estimators=200,
            contamination=0.05,
            random_state=42
        )

        self.rf_classifier = RandomForestClassifier(
            n_estimators=200,
            class_weight='balanced',
            random_state=42
        )

        self.classes = ["Normal", "Suspicious", "Malicious"]

    def train(self, X_train, y_train):
        print("[*] Training Isolation Forest...")
        self.iso_forest.fit(X_train)

        print("[*] Training Random Forest...")
        self.rf_classifier.fit(X_train, y_train)

        print("[+] Training Completed")

    def analyze_node(self, sample):
        l1 = self.iso_forest.predict([sample])[0]
        l2 = self.rf_classifier.predict([sample])[0]

        verdict = self.classes[l2]

        if verdict == "Malicious":
            action = "QUARANTINE DEVICE & BLOCK IP"
            risk = 0.95
        elif verdict == "Suspicious":
            action = "THROTTLE TRAFFIC & ALERT ADMIN"
            risk = 0.70
        else:
            action = "CONTINUE MONITORING"
            risk = 0.05

        return {
            "verdict": verdict,
            "l1_status": "Anomaly" if l1 == -1 else "Normal",
            "l2_status": verdict,
            "risk_score": risk,
            "action": action
        }

# ==========================================================
# MAIN
# ==========================================================

if __name__ == "__main__":

    data = pd.read_csv("kdd_train.csv")
    data = data.drop_duplicates().dropna()

    features = ['duration', 'src_bytes', 'dst_bytes', 'count', 'srv_count']
    X = data[features]

    y = data.iloc[:, -1].apply(map_labels)

    scaler = StandardScaler()
    X = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = HybridSentinel()
    model.train(X_train, y_train)

    # =========================
    # PREDICTIONS
    # =========================

    rf_pred = model.rf_classifier.predict(X_test)

    iso_pred = model.iso_forest.predict(X_test)
    iso_pred = np.where(iso_pred == 1, 0, 1)  # binary mapping

    hybrid_pred = rf_pred  # hybrid = RF final decision

    # =========================
    # ACCURACY
    # =========================

    rf_acc = accuracy_score(y_test, rf_pred)
    iso_acc = accuracy_score((y_test != 0).astype(int), iso_pred)
    hybrid_acc = accuracy_score(y_test, hybrid_pred)

    print("\n===== ACCURACY =====")
    print(f"Isolation Forest : {iso_acc*100:.2f}%")
    print(f"Random Forest    : {rf_acc*100:.2f}%")
    print(f"Hybrid Model     : {hybrid_acc*100:.2f}%")

    # =========================
    # METRICS
    # =========================

    precision = precision_score(y_test, hybrid_pred, average='weighted')
    recall = recall_score(y_test, hybrid_pred, average='weighted')
    f1 = f1_score(y_test, hybrid_pred, average='weighted')

    print("\n===== METRICS =====")
    print(f"Precision : {precision:.4f}")
    print(f"Recall    : {recall:.4f}")
    print(f"F1 Score  : {f1:.4f}")

    # =========================
    # CONFUSION MATRIX
    # =========================

    cm = confusion_matrix(y_test, hybrid_pred)

    labels = ["Normal", "Suspicious", "Malicious"]

    plt.figure(figsize=(6,5))
    plt.imshow(cm)

    plt.xticks([0,1,2], labels)
    plt.yticks([0,1,2], labels)

    plt.title("Confusion Matrix - Hybrid Model")

    for i in range(3):
        for j in range(3):
            plt.text(j, i, cm[i, j], ha='center', va='center')

    plt.colorbar()
    plt.savefig("confusion_matrix.png")
    plt.show()

    # =========================
    # ACCURACY GRAPH
    # =========================

    models = ['Isolation Forest', 'Random Forest', 'Hybrid']
    accuracies = [iso_acc*100, rf_acc*100, hybrid_acc*100]

    plt.figure()
    plt.bar(models, accuracies)
    plt.title("Model Accuracy Comparison")
    plt.xlabel("Models")
    plt.ylabel("Accuracy (%)")
    plt.savefig("accuracy_graph.png")
    plt.show()

    # =========================
    # METRICS TABLE
    # =========================

    table_data = {
        "Metric": ["Accuracy", "Precision", "Recall", "F1 Score"],
        "Value": [
            round(hybrid_acc*100, 2),
            round(precision, 4),
            round(recall, 4),
            round(f1, 4)
        ]
    }

    df = pd.DataFrame(table_data)

    plt.figure()
    plt.axis('off')
    table = plt.table(cellText=df.values, colLabels=df.columns, loc='center')
    table.scale(1, 2)
    plt.title("Performance Metrics Table")
    plt.savefig("metrics_table.png")
    plt.show()

    # =========================
    # SAMPLE TEST
    # =========================

    sample = X_test[0]
    result = model.analyze_node(sample)

    print("\n--- SENTINEL ANALYSIS REPORT ---")
    print(f"VERDICT    : {result['verdict']}")
    print(f"L1 STATUS  : {result['l1_status']}")
    print(f"L2 STATUS  : {result['l2_status']}")
    print(f"RISK SCORE : {result['risk_score']*100:.1f}%")
    print(f"ACTION     : {result['action']}")