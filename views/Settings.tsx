
import React from 'react';
import { Card, Button } from '../components/ui';
import { Moon, Sun, Type, Monitor, Check } from 'lucide-react';
import { Theme, AppFont } from '../types';

interface SettingsProps {
  currentTheme: Theme;
  currentFont: AppFont;
  onThemeChange: (t: Theme) => void;
  onFontChange: (f: AppFont) => void;
}

export const SettingsView: React.FC<SettingsProps> = ({ 
  currentTheme, 
  currentFont, 
  onThemeChange, 
  onFontChange 
}) => {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Application Settings</h2>
        <p className="text-slate-500 dark:text-slate-400">Customize the look and feel of your dashboard.</p>
      </div>

      <Card title="Appearance">
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">Choose your preferred theme mode.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => onThemeChange('light')}
              className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                currentTheme === 'light'
                  ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500'
                  : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700'
              }`}
            >
              <div className={`p-2 rounded-full ${currentTheme === 'light' ? 'bg-brand-200 text-brand-700' : 'bg-slate-100 text-slate-600'}`}>
                <Sun className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className={`font-semibold ${currentTheme === 'light' ? 'text-brand-900' : 'text-slate-900 dark:text-white'}`}>Light Mode</div>
                <div className="text-xs text-slate-500">Clean and bright</div>
              </div>
              {currentTheme === 'light' && <Check className="w-5 h-5 text-brand-600 ml-auto" />}
            </button>

            <button
              onClick={() => onThemeChange('dark')}
              className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${
                currentTheme === 'dark'
                  ? 'bg-slate-800 border-brand-500 ring-1 ring-brand-500'
                  : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700'
              }`}
            >
              <div className={`p-2 rounded-full ${currentTheme === 'dark' ? 'bg-slate-700 text-brand-300' : 'bg-slate-100 text-slate-600'}`}>
                <Moon className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className={`font-semibold ${currentTheme === 'dark' ? 'text-white' : 'text-slate-900 dark:text-white'}`}>Dark Mode</div>
                <div className="text-xs text-slate-500">Easy on the eyes</div>
              </div>
              {currentTheme === 'dark' && <Check className="w-5 h-5 text-brand-400 ml-auto" />}
            </button>
          </div>
        </div>
      </Card>

      <Card title="Typography">
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">Select the font style that suits you best.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { id: 'inter', label: 'Inter', desc: 'Modern & Clean', family: 'font-sans' },
              { id: 'roboto', label: 'Roboto', desc: 'Geometric & Open', family: 'font-roboto' },
              { id: 'serif', label: 'Merriweather', desc: 'Classic Serif', family: 'font-serif' }
            ].map((font) => (
              <button
                key={font.id}
                onClick={() => onFontChange(font.id as AppFont)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  currentFont === font.id
                    ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500 dark:bg-slate-800'
                    : 'bg-white border-slate-200 hover:border-slate-300 dark:bg-slate-800 dark:border-slate-700'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <Type className={`w-5 h-5 ${currentFont === font.id ? 'text-brand-600' : 'text-slate-400'}`} />
                  {currentFont === font.id && <Check className="w-4 h-4 text-brand-600" />}
                </div>
                <div className={`font-bold text-lg mb-1 ${font.family} ${currentFont === font.id ? 'text-brand-900 dark:text-white' : 'text-slate-900 dark:text-white'}`}>
                  {font.label}
                </div>
                <div className={`text-xs text-slate-500 ${font.family}`}>
                  The quick brown fox jumps over the lazy dog.
                </div>
              </button>
            ))}
          </div>
        </div>
      </Card>
      
      <div className="flex justify-end">
         <Button onClick={() => alert('Settings saved!')} variant="primary">Save Preferences</Button>
      </div>
    </div>
  );
};
