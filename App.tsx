
import React, { useState, useCallback, useMemo } from 'react';
import { analyzeBattery } from './services/geminiService.ts';
import type { BatteryAnalysis } from './types.ts';
import LoadingSpinner from './components/LoadingSpinner.tsx';
import { 
    BatteryIcon, 
    CalendarIcon, 
    AlertTriangleIcon, 
    LightBulbIcon, 
    CheckCircleIcon,
    BlogIcon,
    LinkedInIcon,
    InstagramIcon,
    GitHubIcon,
    XIcon,
    YouTubeIcon
} from './components/Icons.tsx';

const ResultCard = ({ icon, title, children, colorClass = 'bg-secondary/60' }: { icon: React.ReactNode, title: string, children: React.ReactNode, colorClass?: string }) => (
    <div className={`rounded-xl p-6 shadow-lg transition-all duration-300 hover:shadow-primary/10 ${colorClass}`}>
        <div className="flex items-center gap-4 mb-3">
            {icon}
            <h3 className="text-xl font-semibold text-white">{title}</h3>
        </div>
        <div className="text-primary/90">{children}</div>
    </div>
);

interface BatteryFormData {
  age: string;
  cycles: string;
  dailyUsage: string;
  chargingPattern: 'Normal' | 'Fast';
  temperature: string;
  dod: string;
  usagePattern: 'Light' | 'Medium' | 'Heavy';
}

const initialFormData: BatteryFormData = {
  age: '',
  cycles: '',
  dailyUsage: '',
  chargingPattern: 'Normal',
  temperature: '',
  dod: '',
  usagePattern: 'Medium',
};


const App: React.FC = () => {
    const [analysis, setAnalysis] = useState<BatteryAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState<BatteryFormData>(initialFormData);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const isFormValid = useMemo(() => {
        return Object.values(formData).every(value => String(value).trim() !== '');
    }, [formData]);

    const handleAnalyzeClick = useCallback(async () => {
        if (!isFormValid) return;

        setIsLoading(true);
        setError(null);
        setAnalysis(null);
        
        const numericData = {
            age: parseFloat(formData.age),
            cycles: parseInt(formData.cycles, 10),
            dailyUsage: parseFloat(formData.dailyUsage),
            temperature: parseInt(formData.temperature, 10),
            dod: parseInt(formData.dod, 10),
        };
        
        const dataToSend = { ...formData, ...numericData };

        try {
            const result = await analyzeBattery(dataToSend);
            setAnalysis(result);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    }, [formData, isFormValid]);

    const handleReset = () => {
        setAnalysis(null);
        setError(null);
        setFormData(initialFormData);
    };

    const getHealthColor = (score: number) => {
        if (score > 80) return 'text-green-400';
        if (score > 60) return 'text-yellow-400';
        return 'text-red-500';
    };

    const socialLinks = [
        { href: "https://hereandnowai.com/blog", icon: <BlogIcon className="w-6 h-6" />, name: "Blog" },
        { href: "https://www.linkedin.com/company/hereandnowai/", icon: <LinkedInIcon className="w-6 h-6" />, name: "LinkedIn" },
        { href: "https://instagram.com/hereandnow_ai", icon: <InstagramIcon className="w-6 h-6" />, name: "Instagram" },
        { href: "https://github.com/hereandnowai", icon: <GitHubIcon className="w-6 h-6" />, name: "GitHub" },
        { href: "https://x.com/hereandnow_ai", icon: <XIcon className="w-6 h-6" />, name: "X" },
        { href: "https://youtube.com/@hereandnow_ai", icon: <YouTubeIcon className="w-6 h-6" />, name: "YouTube" }
    ];

    return (
        <div className="min-h-screen text-white font-sans flex items-center justify-center p-4">
            <main className="w-full max-w-4xl mx-auto space-y-8">
                <header className="text-center">
                    <a href="https://hereandnowai.com" target="_blank" rel="noopener noreferrer" className="flex justify-center mb-2">
                        <img src="https://raw.githubusercontent.com/hereandnowai/images/refs/heads/main/logos/HNAI%20Title%20-Teal%20%26%20Golden%20Logo%20-%20DESIGN%203%20-%20Raj-07.png" alt="HERE AND NOW AI Logo" className="h-16 sm:h-20" />
                    </a>
                    <p className="text-md text-primary/80 italic">designed with passion for innovation</p>
                    <h1 className="text-3xl md:text-4xl font-bold text-white mt-6">Predictive Analytics (Battery Life)</h1>
                    <p className="mt-2 text-lg text-primary/70">Enter your battery's details for an AI-powered analysis.</p>
                </header>
                
                <div className="bg-secondary/40 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-primary/20 shadow-2xl shadow-black/50">
                    {isLoading && <LoadingSpinner />}
                    
                    {error && (
                        <div className="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">
                            <h3 className="font-bold text-lg mb-2">Analysis Failed</h3>
                            <p>{error}</p>
                            <button onClick={handleReset} className="mt-4 bg-red-500 hover:bg-red-400 text-white font-bold py-2 px-6 rounded-full transition-colors">
                                Try Again
                            </button>
                        </div>
                    )}

                    {!isLoading && !error && analysis && (
                        <div className="animate-fade-in space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                               <ResultCard icon={<BatteryIcon className={`w-8 h-8 ${getHealthColor(analysis.healthScore)}`} />} title="Battery Health">
                                    <p className={`text-5xl font-bold ${getHealthColor(analysis.healthScore)}`}>{analysis.healthScore}%</p>
                                    <p className="text-primary/70 mt-2">An estimate of your battery's current capacity.</p>
                                </ResultCard>
                                <ResultCard icon={<CalendarIcon className="w-8 h-8 text-primary" />} title="Remaining Useful Life (RUL)">
                                     <p className="text-3xl font-bold text-white">{analysis.rul}</p>
                                     <p className="text-primary/70 mt-2">Based on your usage patterns.</p>
                                </ResultCard>
                            </div>
                             <ResultCard icon={<AlertTriangleIcon className="w-8 h-8 text-yellow-400" />} title="Alert" colorClass="bg-yellow-500/10">
                                <p className="text-yellow-200 text-lg">{analysis.alert}</p>
                            </ResultCard>
                            <ResultCard icon={<LightBulbIcon className="w-8 h-8 text-primary" />} title="Personalized Tips">
                               <ul className="space-y-3">
                                    {analysis.tips.map((tip, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <CheckCircleIcon className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                                            <span className="text-primary/90">{tip}</span>
                                        </li>
                                    ))}
                                </ul>
                            </ResultCard>
                             <div className="text-center pt-4">
                                <button onClick={handleReset} className="bg-secondary/80 hover:bg-secondary text-white font-bold py-3 px-8 rounded-full text-lg transition-colors duration-300">
                                    Analyze Another Battery
                                </button>
                            </div>
                        </div>
                    )}

                    {!isLoading && !error && !analysis && (
                        <form onSubmit={(e) => { e.preventDefault(); handleAnalyzeClick(); }} className="space-y-6 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                <div>
                                    <label htmlFor="age" className="block text-sm font-medium text-primary/80 mb-1">Battery Age (years)</label>
                                    <input type="number" name="age" id="age" value={formData.age} onChange={handleInputChange} className="w-full bg-secondary/70 border border-primary/30 rounded-md p-2 text-white focus:ring-primary focus:border-primary" placeholder="e.g., 1.5" required />
                                </div>
                                <div>
                                    <label htmlFor="cycles" className="block text-sm font-medium text-primary/80 mb-1">Charge Cycles</label>
                                    <input type="number" name="cycles" id="cycles" value={formData.cycles} onChange={handleInputChange} className="w-full bg-secondary/70 border border-primary/30 rounded-md p-2 text-white focus:ring-primary focus:border-primary" placeholder="e.g., 500" required />
                                </div>
                                <div>
                                    <label htmlFor="dailyUsage" className="block text-sm font-medium text-primary/80 mb-1">Avg. Daily Usage (hours)</label>
                                    <input type="number" name="dailyUsage" id="dailyUsage" value={formData.dailyUsage} onChange={handleInputChange} className="w-full bg-secondary/70 border border-primary/30 rounded-md p-2 text-white focus:ring-primary focus:border-primary" placeholder="e.g., 6" required />
                                </div>
                                <div>
                                    <label htmlFor="temperature" className="block text-sm font-medium text-primary/80 mb-1">Avg. Temperature (°C)</label>
                                    <input type="number" name="temperature" id="temperature" value={formData.temperature} onChange={handleInputChange} className="w-full bg-secondary/70 border border-primary/30 rounded-md p-2 text-white focus:ring-primary focus:border-primary" placeholder="e.g., 35" required />
                                </div>
                                <div>
                                    <label htmlFor="dod" className="block text-sm font-medium text-primary/80 mb-1">Depth of Discharge (DoD %)</label>
                                    <input type="number" name="dod" id="dod" value={formData.dod} onChange={handleInputChange} className="w-full bg-secondary/70 border border-primary/30 rounded-md p-2 text-white focus:ring-primary focus:border-primary" placeholder="e.g., 80" required />
                                </div>
                                <div>
                                    <label htmlFor="chargingPattern" className="block text-sm font-medium text-primary/80 mb-1">Charging Pattern</label>
                                    <select name="chargingPattern" id="chargingPattern" value={formData.chargingPattern} onChange={handleInputChange} className="w-full bg-secondary/70 border border-primary/30 rounded-md p-2 text-white focus:ring-primary focus:border-primary">
                                        <option>Normal</option>
                                        <option>Fast</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                     <label htmlFor="usagePattern" className="block text-sm font-medium text-primary/80 mb-1">Usage Pattern</label>
                                     <select name="usagePattern" id="usagePattern" value={formData.usagePattern} onChange={handleInputChange} className="w-full bg-secondary/70 border border-primary/30 rounded-md p-2 text-white focus:ring-primary focus:border-primary">
                                        <option>Light</option>
                                        <option>Medium</option>
                                        <option>Heavy</option>
                                     </select>
                                </div>
                            </div>
                            <div className="pt-4 text-center">
                                <button type="submit" disabled={!isFormValid || isLoading} className="bg-primary hover:bg-yellow-300 disabled:bg-gray-500 disabled:cursor-not-allowed text-secondary font-bold py-3 px-8 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-lg shadow-primary/30">
                                    {isLoading ? 'Analyzing...' : 'Analyze Battery Health'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
                 <footer className="text-center text-primary/70 text-sm space-y-4 pt-4">
                    <div className="flex justify-center items-center space-x-4">
                        {socialLinks.map(link => (
                            <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.name} className="hover:text-primary transition-colors">
                                {link.icon}
                            </a>
                        ))}
                    </div>
                    <p>&copy; {new Date().getFullYear()} HERE AND NOW AI - Artificial Intelligence Research Institute. All Rights Reserved.</p>
                    <p>Developed by Nikitha Menon [ AI Products Engineering Team ]</p>
                    <p>Analysis is based on user-provided data and for illustrative purposes only. Powered by Google Gemini.</p>
                </footer>
            </main>
             <style>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.5s ease-out forwards;
                }
                /* Hide number input spinners */
                input[type=number]::-webkit-inner-spin-button, 
                input[type=number]::-webkit-outer-spin-button { 
                  -webkit-appearance: none; 
                  margin: 0; 
                }
                input[type=number] {
                  -moz-appearance: textfield;
                }
            `}</style>
        </div>
    );
};

export default App;
