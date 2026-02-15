# Food Insecurity Exploratory Data Analysis

## 📊 Project Overview
This project performs comprehensive exploratory data analysis (EDA) on food insecurity data from Connecticut (2015). The analysis examines the relationship between socioeconomic factors and food insecurity across different municipalities and neighborhoods.

## 🎯 Objectives
- Analyze patterns and trends in food insecurity across Connecticut
- Identify correlations between demographic, economic, and social factors
- Visualize key insights about food insecurity distribution
- Understand the meal gap and SNAP (Supplemental Nutrition Assistance Program) dynamics

## 📁 Dataset
**Source:** Connecticut Food Insecurity Data (2015)  
**File:** `tabular.health_food_insecurity_omad_ct_2015.csv`

### Key Features:
- **Geographic Information:** Municipal, Neighborhood (NHD), County
- **Demographic Data:** Population, poverty percentage, unemployment rate
- **Food Insecurity Metrics:** Food insecurity percentage, number of food insecure individuals
- **Economic Indicators:** Home ownership rates, cost indices
- **SNAP Data:** SNAP participation rates (below and above poverty line)
- **Meal Gap Analysis:** Shortage calculations and OMAD goals

## 🔍 Analysis Components

### 1. Data Exploration
- Dataset structure and statistics
- Missing value analysis
- Data type verification

### 2. Statistical Analysis
- Descriptive statistics for all variables
- Correlation analysis between socioeconomic factors
- Distribution analysis of key metrics

### 3. Data Visualization
- Geographic distribution of food insecurity
- Correlation heatmaps
- Trend analysis across municipalities
- Comparative visualizations

## 🛠️ Technologies Used
- **Python 3.x**
- **Pandas** - Data manipulation and analysis
- **NumPy** - Numerical computations
- **Matplotlib** - Data visualization
- **Seaborn** - Statistical data visualization
- **Jupyter Notebook** - Interactive development environment

## 📂 Project Structure
```
food-insecurity-eda/
├── data/
│   └── tabular.health_food_insecurity_omad_ct_2015.csv
├── notebooks/
│   └── EDA_PROJECT.ipynb
├── docs/
│   └── Exploratory Data Analysis and Visualization on Food Insecurity.pdf
├── requirements.txt
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites
```bash
Python 3.7 or higher
pip (Python package manager)
```

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Reguvinay/Exploratory_Data-_Analyst.git
cd Exploratory_Data-_Analyst
```

2. **Create a virtual environment (recommended)**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install required packages**
```bash
pip install -r requirements.txt
```

4. **Launch Jupyter Notebook**
```bash
jupyter notebook
```

5. **Open the notebook**
Navigate to `notebooks/EDA_PROJECT.ipynb` and run the cells sequentially.

## 📊 Key Findings

The analysis reveals:
- Correlation patterns between poverty rates and food insecurity
- Geographic variations in food insecurity across Connecticut
- Impact of unemployment on food security
- SNAP program participation trends
- Meal gap analysis and resource shortfalls

For detailed findings, please refer to the [PDF report](docs/Exploratory%20Data%20Analysis%20and%20Visualization%20on%20Food%20Insecurity.pdf).

## 📈 Usage

The Jupyter notebook contains step-by-step analysis with detailed comments. Each section can be run independently:

1. **Data Loading:** Import and preview the dataset
2. **Data Cleaning:** Handle missing values and data types
3. **Exploratory Analysis:** Generate descriptive statistics
4. **Visualization:** Create plots and charts
5. **Insights:** Interpret findings and draw conclusions

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

**Vinay Regu**
- GitHub: [@Reguvinay](https://github.com/Reguvinay)

## 🙏 Acknowledgments

- Data source: Connecticut Health Department
- OMAD (One Meal a Day) food security initiative
- Community organizations working to address food insecurity

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Note:** This analysis is for educational and research purposes. The data represents a snapshot from 2015 and may not reflect current conditions.
