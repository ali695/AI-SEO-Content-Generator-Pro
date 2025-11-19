import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface AnalysisResult {
    wordCount: number;
    keywordDensity: { keyword: string; count: number; density: string; }[];
    readabilityScore: number;
    readabilityLevel: string;
}

@Component({
    selector: 'app-content-analyzer',
    imports: [CommonModule, FormsModule],
    templateUrl: './content-analyzer.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentAnalyzerComponent {
    text = signal('');
    focusKeyword = signal('');
    result = signal<AnalysisResult | null>(null);
    isAnalyzing = signal(false);

    analyze() {
        if (!this.text().trim()) return;
        this.isAnalyzing.set(true);

        // Simulate processing time
        setTimeout(() => {
            const words = this.text().match(/\b(\w+)\b/g) || [];
            const sentences = this.text().match(/[^.!?]+[.!?]+/g) || [];
            const syllables = this.countSyllables(this.text());

            const wordCount = words.length;
            const sentenceCount = sentences.length;

            const readabilityScore = this.calculateFleschReadingEase(wordCount, sentenceCount, syllables);
            
            const keywordDensity = this.calculateKeywordDensity(words);

            this.result.set({
                wordCount,
                keywordDensity,
                readabilityScore: Math.round(readabilityScore),
                readabilityLevel: this.getReadabilityLevel(readabilityScore)
            });
            this.isAnalyzing.set(false);
        }, 500);
    }
    
    private calculateKeywordDensity(words: string[]): { keyword: string; count: number; density: string; }[] {
        const focusKeywords = this.focusKeyword().toLowerCase().split(',').map(k => k.trim()).filter(Boolean);
        if (focusKeywords.length === 0) return [];
        
        const lowerCaseWords = words.map(w => w.toLowerCase());
        const totalWords = lowerCaseWords.length;

        return focusKeywords.map(keyword => {
            const count = lowerCaseWords.filter(word => word === keyword).length;
            const density = totalWords > 0 ? ((count / totalWords) * 100).toFixed(2) + '%' : '0.00%';
            return { keyword, count, density };
        });
    }

    private countSyllables(text: string): number {
        text = text.toLowerCase();
        if (text.length <= 3) { return 1; }
        text = text.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
        text = text.replace(/^y/, '');
        const matches = text.match(/[aeiouy]{1,2}/g);
        return matches ? matches.length : 0;
    }

    private calculateFleschReadingEase(wordCount: number, sentenceCount: number, syllableCount: number): number {
        if (wordCount === 0 || sentenceCount === 0) return 0;
        return 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllableCount / wordCount);
    }
    
    private getReadabilityLevel(score: number): string {
        if (score > 90) return "Very Easy (5th grader)";
        if (score > 80) return "Easy (6th grader)";
        if (score > 70) return "Fairly Easy (7th grader)";
        if (score > 60) return "Standard (8th & 9th grader)";
        if (score > 50) return "Fairly Difficult (10th to 12th grader)";
        if (score > 30) return "Difficult (College)";
        return "Very Confusing (College graduate)";
    }
}
