MultiSense-HAR: Edge-Optimized Multi-Modal Human Activity Recognition & Biometric Intelligence EngineMultiSense-HAR is a high-performance, asynchronous multi-modal machine learning architecture engineered for real-time human activity classification and identity validation. By unifying triaxial smartphone telemetry stream analytics, low-latency computer vision edge models, and localized digital signal processing, the system addresses high-dimensional classification challenges across multiple distinct sensory horizons.                           
                         [ Multi-Modal Input Matrix ]
                               /         |          \
                 (WiFi Telemetry)  (Webcam Stream)   (Microphone Audio)
                       /                 |                  \
            [Heuristic DSP Node]   [MediaPipe TFLite]   [Local Speech DSP]
                      |                  |                  |
           [Dual-Layer HAR Engine] [Biometric Gateway]  [Asynchronous TTS]
🏗️ Production-Grade System Architecture
1. Dual-Layer Hybrid HAR EngineTo resolve the classical performance-latency trade-off inherent to multi-feature inferencing, the architecture implements a decoupled dual-layer processing framework:Layer 1 (Live Real-Time Inference): A localized sliding-window (1.5s epoch) Digital Signal Processing (DSP) engine executing at 20Hz. Computes triaxial Standard Deviation, Signal Magnitude Area (SMA), and isolated gravity vectors ($\mu_x, \mu_y, \mu_z$) to handle macro-state tracking with sub-5ms latency.Layer 2 (Historical Batch Analytics): A highly regularized, frozen Support Vector Machine (SVM) leveraging a non-linear Radial Basis Function (RBF) kernel ($C=10.0$). This engine evaluates 561 engineered time and frequency domain statistical parameters, yielding 95.49% macro accuracy on unseen evaluation partitions.2. Edge-Native Biometric Security GatewayExpression-Invariant Identification: Utilizes a custom structural filter isolating 10 rigid, bone-anchored facial landmarks (discarding soft-tissue variants). Applies spatial normalization relative to the horizontal inter-ocular scale to ensure strict scale and lighting invariance.Biofeedback & Cognitive Exertion Analytics: Intercepts MediaPipe Blendshapes coefficients to evaluate real-time physical exertion trends based on muscle contraction signatures rather than pixel tracking.Hygiene Compliance Check: Computes horizontal structural texture variance ratios between baseline face patches (forehead) and jaw elements to validate safety profiles programmatically via an active rolling-average filter.
2. 📈 Machine Learning Benchmarks & LeaderboardThe predictive models were rigorously trained on 10,299 serialized sensor vectors. Multi-collinearity limitations encountered in probabilistic variants were resolved via orthogonalization pipelines using Principal Component Analysis (PCA), preserving 95% total variance across 30 principal components.Model PipelineFeature DimensionsTraining Compute LatencyGlobal Macro AccuracyMacro F1​-ScoreGaussian Naïve Bayes (Raw Baseline)5610.530s77.03%76.72%Gaussian Naïve Bayes (PCA Orthogonalized)300.070s81.57% (+4.54% error drop)80.54%Baseline KNN (BallTree Spatial Index, $k=5$)300.070s84.26%83.97%Semi-Supervised KNN (Unsupervised Feature-Augmented)310.075s84.39% (Ablation Gain)84.10%Champion SVM (Full Space RBF, $C=10.0$)5618.620s95.49%95.40%
3. 🔬 Feature Engineering Innovation (Ablation Proof)During processing pipelines, an unsupervised $K$-Means clustering clustering sequence ($k=6$, Silhouette $= 0.1741$) was run concurrently. The raw latent cluster IDs were extracted and horizontally concatenated to the PCA spatial array as a 31st feature vector. Retraining the localized KNN model on this augmented matrix proved a net positive $F_1$-score optimization shift (+0.13%), confirming that unsupervised distribution paths capture geometric densities often compressed away during classic linear dimensionality transformations.
4. 🛠️ Technology Stack & DependenciesCore Systems Backend: FastAPI, Uvicorn (Asynchronous HTTP/UDP Engine), Python 3.13Analytics & Vector Compute: Scikit-Learn, NumPy, Pandas, JoblibEdge Computer Vision: OpenCV, Google MediaPipe (TFLite Runtime Framework)Localized Audio Signal Processing: SpeechRecognition, Pyttsx3 Asynchronous Thread Daemon
5. 📂 Project BlueprintPlaintextMultiSense-HAR/
├── data/                  # Serialized training splits, user biometrics, validation tables
├── notebooks/             # End-to-end reproducible research pipelines (01_EDA to 09_Evaluation)
├── src/                   # Modular Object-Oriented production scripts
│   ├── data_loader.py     # Asynchronous file IO pipelines
│   ├── preprocessor.py    # Standardizing pipelines & PCA transformation matrix anchors
│   ├── models.py          # Serialized abstract models implementations
│   └── visualizer.py      # Automated dynamic diagnostic matrix plotter
├── demos/                 # Decoupled interface modules for live hand/voice streams
├── models/                # Deep deployment Caffe CNN weights (Age & Gender classification)
├── outputs/               # Serialized model artifacts (.pkl) & operational static graphics
├── app.py                 # FastAPI system loop coordination routing core
├── config.json            # Central parameter initialization register
└── requirements.txt       # Production dependency pinning manifest
🚀 Deployment & Initialization Protocol1. Environment Sandbox InstantiationBashgit clone https://github.com/your-username/MultiSense-HAR.git
cd MultiSense-HAR
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt
6. Launch the Application DaemonExecute the backend routing server. The framework will bind locally to expose production-ready endpoints:Bashpython app.py
Navigate to http://localhost:8000 to interact with the system management interface.3. Live Telemetry Payload Ingestion ConfigurationFor instant edge tracking via smartphone sensors using Sensor Logger (or similar UDP streaming tool), input your direct network socket target into your device interface configurations

📧 Enterprise Evaluation 
ContactFor professional architecture reviews, technical documentation audits, or employment vetting inquiries:
Lead Engineer: Arooj RafiqueContact
Direct: [2024se5@student.uet.edu.com]
Academic Base: University of Engineering and Technology (UET) Lahore — Software Engineering Matrix
