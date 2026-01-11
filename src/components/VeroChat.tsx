import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Target, TrendingUp, Calculator, Lightbulb, Calendar, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner@2.0.3';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'vero';
  timestamp: Date;
  type?: 'text' | 'savings-calculator' | 'compound-calculator' | 'savings-result' | 'compound-result';
  data?: any;
}

interface SavingsResult {
  monthlyAmount: number;
  totalMonths: number;
  targetAmount: number;
  targetDate: string;
  goalDescription?: string;
  tips: string[];
}

interface CompoundResult {
  totalValue: number;
  totalContributions: number;
  totalInterest: number;
  yearByYearBreakdown: {
    year: number;
    balance: number;
    interest: number;
  }[];
}

export function VeroChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [recentChats, setRecentChats] = useState<{ id: string; timestamp: Date; preview: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Calculator states
  const [showSavingsCalc, setShowSavingsCalc] = useState(false);
  const [showCompoundCalc, setShowCompoundCalc] = useState(false);

  // Real data states
  const [budgets, setBudgets] = useState<any>({});
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load real data on mount
  useEffect(() => {
    loadRealData();
    loadChatHistory();
  }, []);

  const loadRealData = async () => {
    try {
      // Load budgets
      const budgetResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/budgets`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (budgetResponse.ok) {
        const budgetData = await budgetResponse.json();
        setBudgets(budgetData.budgets || {});
      }

      // Load transactions from backend
      const transactionResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/transactions`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (transactionResponse.ok) {
        const transactionData = await transactionResponse.json();
        const backendTransactions = transactionData.transactions || [];
        
        // Convert backend transactions to frontend format
        const formattedTransactions = backendTransactions.map((t: any) => ({
          id: t.id,
          amount: t.amount,
          category: t.category,
          date: new Date(t.date),
          merchant: t.source || t.merchant,
          type: t.type || (t.categoryGroup?.includes('Income') ? 'income' : 'expense'),
          categoryGroup: t.categoryGroup
        }));
        
        setTransactions(formattedTransactions);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading real data:', error);
      setLoading(false);
    }
  };

  const loadChatHistory = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/vero-chat-history`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.messages && Array.isArray(data.messages)) {
          // Restore messages with proper date objects
          const restoredMessages = data.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }));
          setMessages(restoredMessages);
        }
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const saveChatHistory = async (newMessages: Message[]) => {
    try {
      // Keep only the last 5 messages (10 total including user + vero pairs)
      const messagesToSave = newMessages.slice(-10);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/vero-chat-history`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ messages: messagesToSave })
        }
      );

      if (!response.ok) {
        console.error('Error saving chat history:', await response.text());
      }
    } catch (error) {
      console.error('Error saving chat history:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const detectCalculatorRequest = (userMessage: string): 'savings' | 'compound' | null => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (
      (lowerMessage.includes('savings') && (lowerMessage.includes('goal') || lowerMessage.includes('plan'))) ||
      (lowerMessage.includes('save') && (lowerMessage.includes('calculator') || lowerMessage.includes('help'))) ||
      lowerMessage.includes('how much') && lowerMessage.includes('save')
    ) {
      return 'savings';
    }
    
    if (
      lowerMessage.includes('compound') ||
      (lowerMessage.includes('invest') && lowerMessage.includes('calculator')) ||
      (lowerMessage.includes('investment') && lowerMessage.includes('grow'))
    ) {
      return 'compound';
    }
    
    return null;
  };

  const generateVeroResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check if it's a calculator request
    const calcType = detectCalculatorRequest(userMessage);
    if (calcType) {
      return ''; // Will be handled by calculator display
    }

    // Calculate real data insights
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    // Filter transactions for this week and this month
    const recentTransactions = transactions.filter(t => new Date(t.date) >= weekAgo);
    const monthTransactions = transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
    });
    
    // Separate income and expenses
    const weekExpenses = recentTransactions.filter(t => t.type === 'expense');
    const weekIncome = recentTransactions.filter(t => t.type === 'income');
    const monthExpenses = monthTransactions.filter(t => t.type === 'expense');
    const monthIncome = monthTransactions.filter(t => t.type === 'income');
    
    const weeklySpent = weekExpenses.reduce((sum, t) => sum + t.amount, 0);
    const weeklyIncome = weekIncome.reduce((sum, t) => sum + t.amount, 0);
    const monthlySpent = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
    const monthlyIncome = monthIncome.reduce((sum, t) => sum + t.amount, 0);
    
    // Group transactions by category (expenses only)
    const categoryTotals: { [key: string]: number } = {};
    weekExpenses.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    const topCategories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);

    // Calculate budget info
    const budgetCount = Object.keys(budgets).length;
    const budgetArray = Object.values(budgets) as any[];
    
    // Financial recap / spending summary
    if (lowerMessage.includes('recap') || lowerMessage.includes('summary') || lowerMessage.includes('last week') || lowerMessage.includes('recent')) {
      if (recentTransactions.length === 0) {
        return "You haven't had any transactions in the past week. Great job if you're trying to save! 🎯";
      }
      
      let response = '';
      
      // Income summary
      if (weekIncome.length > 0) {
        response += `💰 Income: You earned $${weeklyIncome.toFixed(2)} this week. `;
      }
      
      // Expense summary
      if (weekExpenses.length > 0) {
        response += `💸 Expenses: You spent $${weeklySpent.toFixed(2)} across ${weekExpenses.length} transaction${weekExpenses.length !== 1 ? 's' : ''}.`;
        
        if (topCategories.length > 0) {
          response += ` Your top ${topCategories.length === 1 ? 'category was' : 'categories were'} ${topCategories[0][0]} ($${topCategories[0][1].toFixed(2)})`;
          if (topCategories.length > 1) {
            response += ` and ${topCategories[1][0]} ($${topCategories[1][1].toFixed(2)})`;
          }
          response += '.';
        }
      }
      
      // Net calculation
      if (weekIncome.length > 0 && weekExpenses.length > 0) {
        const netAmount = weeklyIncome - weeklySpent;
        if (netAmount > 0) {
          response += ` 🎉 Net positive: $${netAmount.toFixed(2)}!`;
        } else if (netAmount < 0) {
          response += ` ⚠️ Net negative: -$${Math.abs(netAmount).toFixed(2)}.`;
        }
      }
      
      response += ' Keep tracking to stay on top of your finances! 📊';
      return response;
    }
    
    // Budget questions
    if (lowerMessage.includes('budget') && !lowerMessage.includes('help') && !lowerMessage.includes('plan')) {
      if (budgetCount === 0) {
        return "You haven't set any budgets yet! I can help you create a budget for categories like Groceries, Dining, Transportation, and more. Would you like to set one up? 💰";
      }
      
      let response = `You currently have ${budgetCount} budget${budgetCount !== 1 ? 's' : ''} set up`;
      
      if (budgetArray.length > 0) {
        const budgetNames = budgetArray.slice(0, 3).map((b: any) => b.name).join(', ');
        response += ` including ${budgetNames}`;
        if (budgetCount > 3) {
          response += ` and ${budgetCount - 3} more`;
        }
      }
      
      response += '. Your budgets are helping you stay organized! 🎯';
      return response;
    }
    
    // Specific category questions
    if (lowerMessage.includes('groceries') || lowerMessage.includes('food')) {
      const groceryTransactions = transactions.filter(t => t.category.toLowerCase().includes('groceries'));
      const groceryTotal = groceryTransactions.reduce((sum, t) => sum + t.amount, 0);
      
      if (groceryTransactions.length === 0) {
        return "I don't see any grocery transactions recently. Track your grocery spending to get personalized insights! 🛒";
      }
      
      const groceryBudget = budgetArray.find((b: any) => b.name.toLowerCase().includes('groceries'));
      
      if (groceryBudget) {
        const percentage = (groceryTotal / groceryBudget.budget) * 100;
        if (percentage > 100) {
          return `Your grocery spending is $${groceryTotal.toFixed(2)}, which is ${(percentage - 100).toFixed(2)}% over your $${groceryBudget.budget.toFixed(2)} budget. Consider meal planning to reduce costs! 🛒`;
        } else {
          return `Your grocery spending is $${groceryTotal.toFixed(2)}, which is ${(100 - percentage).toFixed(2)}% under your $${groceryBudget.budget.toFixed(2)} budget. Great job staying on track! 🛒`;
        }
      } else {
        return `You've spent $${groceryTotal.toFixed(2)} on groceries recently across ${groceryTransactions.length} transactions. Consider setting a grocery budget to track your progress! 🛒`;
      }
    }
    
    // Dining questions
    if (lowerMessage.includes('dining') || lowerMessage.includes('coffee') || lowerMessage.includes('restaurant')) {
      const diningTransactions = transactions.filter(t => 
        t.category.toLowerCase().includes('dining') || t.category.toLowerCase().includes('coffee')
      );
      const diningTotal = diningTransactions.reduce((sum, t) => sum + t.amount, 0);
      
      if (diningTransactions.length === 0) {
        return "I don't see any dining or coffee transactions recently. 🍽️";
      }
      
      return `You've spent $${diningTotal.toFixed(2)} on dining and coffee across ${diningTransactions.length} recent transactions. The average was $${(diningTotal / diningTransactions.length).toFixed(2)} per visit. ☕`;
    }
    
    // Savings advice
    if (lowerMessage.includes('save') || lowerMessage.includes('saving')) {
      if (budgetCount > 0) {
        return `Based on your ${budgetCount} budget${budgetCount !== 1 ? 's' : ''}, I can help you identify savings opportunities. To create a specific savings goal (like for a vacation), just ask me to help you plan a savings goal! 💰`;
      }
      return "Want to save more? I can help you create a personalized savings plan for goals like vacations, emergency funds, or big purchases. Just ask me to help you plan a savings goal! 💰";
    }
    
    // Investment questions
    if (lowerMessage.includes('invest') || lowerMessage.includes('grow')) {
      return "Investing can help your money grow over time! I have a compound interest calculator that shows how your investments could grow. Just ask me to 'show investment growth' or 'calculate compound interest'! 📈";
    }
    
    // Monthly overview questions
    if (lowerMessage.includes('this month') || lowerMessage.includes('monthly') || lowerMessage.includes('month overview')) {
      if (monthTransactions.length === 0) {
        return "You haven't had any transactions this month yet. Start tracking to see your monthly overview! 📅";
      }
      
      let response = '';
      
      if (monthIncome.length > 0) {
        response += `💰 Income: $${monthlyIncome.toFixed(2)}. `;
      }
      
      if (monthExpenses.length > 0) {
        response += `💸 Expenses: $${monthlySpent.toFixed(2)} (${monthExpenses.length} transactions). `;
      }
      
      if (monthIncome.length > 0 && monthExpenses.length > 0) {
        const netAmount = monthlyIncome - monthlySpent;
        const savingsRate = (netAmount / monthlyIncome) * 100;
        
        if (netAmount > 0) {
          response += `🎉 You're saving $${netAmount.toFixed(2)} this month (${savingsRate.toFixed(1)}% savings rate)!`;
        } else if (netAmount < 0) {
          response += `⚠️ You're spending $${Math.abs(netAmount).toFixed(2)} more than you're earning this month.`;
        }
      }
      
      return response;
    }
    
    // Income tracking questions
    if (lowerMessage.includes('income') && !lowerMessage.includes('budget')) {
      if (monthIncome.length === 0) {
        return "I don't see any income transactions this month. Add your paycheque or other income sources to track your earnings! 💵";
      }
      
      let response = `This month, you've earned $${monthlyIncome.toFixed(2)} from ${monthIncome.length} income source${monthIncome.length !== 1 ? 's' : ''}. `;
      
      // Group income by category
      const incomeByCategory: { [key: string]: number } = {};
      monthIncome.forEach(t => {
        incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + t.amount;
      });
      
      const topIncomeSources = Object.entries(incomeByCategory)
        .sort((a, b) => b[1] - a[1]);
      
      if (topIncomeSources.length > 0) {
        response += `Your main income source${topIncomeSources.length > 1 ? 's are' : ' is'} ${topIncomeSources[0][0]} ($${topIncomeSources[0][1].toFixed(2)})`;
        if (topIncomeSources.length > 1) {
          response += ` and ${topIncomeSources[1][0]} ($${topIncomeSources[1][1].toFixed(2)})`;
        }
        response += '. ';
      }
      
      response += '💰';
      return response;
    }
    
    // Financial health questions
    if (lowerMessage.includes('how am i doing') || lowerMessage.includes('financial health') || lowerMessage.includes('am i on track')) {
      if (monthTransactions.length === 0) {
        return "I need more data to assess your financial health. Start tracking your income and expenses! 📊";
      }
      
      let response = "Let me give you a financial health check! 🏥\n\n";
      
      if (monthIncome.length > 0 && monthExpenses.length > 0) {
        const netAmount = monthlyIncome - monthlySpent;
        const savingsRate = (netAmount / monthlyIncome) * 100;
        
        if (savingsRate >= 20) {
          response += "✅ Excellent! You're saving 20%+ of your income. ";
        } else if (savingsRate >= 10) {
          response += "👍 Good! You're saving 10-20% of your income. ";
        } else if (savingsRate > 0) {
          response += "⚠️ You're saving less than 10% - try to increase this! ";
        } else {
          response += "🚨 Alert! You're spending more than you earn. Time to cut expenses. ";
        }
      }
      
      if (budgetCount > 0) {
        response += `You have ${budgetCount} budget${budgetCount !== 1 ? 's' : ''} set up, which is great for tracking! `;
      } else {
        response += "Consider setting budgets to better track your spending. ";
      }
      
      response += "\n\nKeep up the good work! 💪";
      return response;
    }
    
    // Category insights
    if (lowerMessage.includes('category') || lowerMessage.includes('categories') || lowerMessage.includes('where')) {
      if (categoryTotals && Object.keys(categoryTotals).length > 0) {
        const allCategories = Object.entries(categoryTotals)
          .sort((a, b) => b[1] - a[1]);
        
        let response = "Here's where your money is going:\n\n";
        allCategories.slice(0, 5).forEach(([cat, amount]) => {
          response += `• ${cat}: $${amount.toFixed(2)}\n`;
        });
        
        if (allCategories.length > 5) {
          response += `\n...and ${allCategories.length - 5} more categories.`;
        }
        
        return response;
      }
      return "I need more transaction data to show category insights. Keep tracking your spending! 📊";
    }
    
    // Greeting responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi ') || lowerMessage === 'hi' || lowerMessage.includes('hey')) {
      return `Hello! 👋 I'm Vero, your financial assistant. I can help you track spending, set budgets, plan savings goals, and more. What would you like to know about your finances?`;
    }
    
    // Thank you
    if (lowerMessage.includes('thank')) {
      return "You're welcome! I'm here anytime you need financial guidance. 😊";
    }
    
    // Default helpful response with personalized context
    let response = "I'm here to help with your finances! ";
    
    if (budgetCount > 0) {
      response += `You have ${budgetCount} budget${budgetCount !== 1 ? 's' : ''} set up. `;
    }
    
    if (recentTransactions.length > 0) {
      response += `I see you've had ${recentTransactions.length} transaction${recentTransactions.length !== 1 ? 's' : ''} in the past week. `;
    }
    
    response += "\n\nI can help you with:\n";
    response += "• Spending recaps and summaries\n";
    response += "• Budget insights and advice\n";
    response += "• Savings goal planning\n";
    response += "• Investment growth calculations\n";
    response += "• Category-specific insights\n\n";
    response += "What would you like to explore? 💡";
    
    return response;
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = inputValue;
    setInputValue('');
    setIsTyping(true);

    // Check if user is requesting a calculator
    const calcType = detectCalculatorRequest(currentInput);

    setTimeout(() => {
      let newVeroMessage: Message;
      
      if (calcType === 'savings') {
        // Show savings calculator
        newVeroMessage = {
          id: (Date.now() + 1).toString(),
          text: "I'll help you plan your savings goal! Fill in the details below:",
          sender: 'vero',
          timestamp: new Date(),
          type: 'savings-calculator'
        };
        setMessages(prev => [...prev, newVeroMessage]);
        setShowSavingsCalc(true);
      } else if (calcType === 'compound') {
        // Show compound interest calculator
        newVeroMessage = {
          id: (Date.now() + 1).toString(),
          text: "Let's see how your investments can grow! Enter your details:",
          sender: 'vero',
          timestamp: new Date(),
          type: 'compound-calculator'
        };
        setMessages(prev => [...prev, newVeroMessage]);
        setShowCompoundCalc(true);
      } else {
        // Regular text response
        const responseText = generateVeroResponse(currentInput);
        newVeroMessage = {
          id: (Date.now() + 1).toString(),
          text: responseText,
          sender: 'vero',
          timestamp: new Date()
        };
        setMessages(prev => {
          const updated = [...prev, newVeroMessage];
          // Save chat history after updating messages
          saveChatHistory(updated);
          return updated;
        });
      }
      setIsTyping(false);
    }, 800 + Math.random() * 800);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSavingsCalculation = (goalDescription: string, goalAmount: string, targetDate: string) => {
    const amount = parseFloat(goalAmount);
    const target = new Date(targetDate);
    const today = new Date();
    
    if (isNaN(amount) || !targetDate) return;

    const months = Math.max(1, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30)));
    const monthlyAmount = amount / months;

    // Generate personalized tips based on the goal
    const tips: string[] = [];
    
    if (monthlyAmount > 500) {
      tips.push('Consider cutting back on dining out - you could save $150-200/month');
      tips.push('Review your streaming subscriptions - average savings of $30-50/month');
      tips.push('Pack lunch 3x per week to save approximately $100/month');
    } else if (monthlyAmount > 200) {
      tips.push('Skip one coffee shop visit per week to save $20-30/month');
      tips.push('Reduce entertainment spending by 20% for extra savings');
      tips.push('Cook at home twice more per week to save $80/month');
    } else {
      tips.push('Bring lunch from home once a week to save $40/month');
      tips.push('Cancel one unused subscription to free up $15/month');
      tips.push('Reduce impulse purchases by using a 24-hour rule');
    }

    tips.push('Review your Flexible Expenses - these are easiest to optimize');
    tips.push(`Set up automatic transfers of $${monthlyAmount.toFixed(2)} on payday`);

    const result: SavingsResult = {
      monthlyAmount,
      totalMonths: months,
      targetAmount: amount,
      targetDate,
      goalDescription,
      tips
    };

    // Add result message
    const resultMessage: Message = {
      id: (Date.now() + 2).toString(),
      text: '',
      sender: 'vero',
      timestamp: new Date(),
      type: 'savings-result',
      data: result
    };

    setMessages(prev => [...prev, resultMessage]);
    setShowSavingsCalc(false);
  };

  const handleCompoundCalculation = (monthlyContribution: string, annualReturn: string, years: string) => {
    const monthly = parseFloat(monthlyContribution);
    const rate = parseFloat(annualReturn) / 100;
    const totalYears = parseFloat(years);

    if (isNaN(monthly) || isNaN(rate) || isNaN(totalYears)) return;

    const monthlyRate = rate / 12;
    const totalMonths = totalYears * 12;

    let balance = 0;
    const yearByYearBreakdown: { year: number; balance: number; interest: number }[] = [];

    for (let month = 1; month <= totalMonths; month++) {
      balance = balance * (1 + monthlyRate) + monthly;
      
      if (month % 12 === 0) {
        const year = month / 12;
        const contributions = monthly * month;
        const interest = balance - contributions;
        yearByYearBreakdown.push({
          year,
          balance,
          interest
        });
      }
    }

    const totalContributions = monthly * totalMonths;
    const totalInterest = balance - totalContributions;

    const result: CompoundResult = {
      totalValue: balance,
      totalContributions,
      totalInterest,
      yearByYearBreakdown: yearByYearBreakdown.slice(-5)
    };

    // Add result message
    const resultMessage: Message = {
      id: (Date.now() + 2).toString(),
      text: '',
      sender: 'vero',
      timestamp: new Date(),
      type: 'compound-result',
      data: result
    };

    setMessages(prev => [...prev, resultMessage]);
    setShowCompoundCalc(false);
  };

  const handleResetChat = async () => {
    // Save current chat to recent chats if there are messages
    if (messages.length > 0) {
      const chatId = `chat-${Date.now()}`;
      const firstUserMessage = messages.find(m => m.sender === 'user');
      const preview = firstUserMessage ? firstUserMessage.text.substring(0, 50) : 'Empty chat';
      
      const newRecentChat = {
        id: chatId,
        timestamp: new Date(),
        preview: preview,
        messages: messages
      };

      // Save to backend
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/vero-recent-chats`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ chat: newRecentChat })
          }
        );

        if (response.ok) {
          // Reload recent chats
          loadRecentChats();
        }
      } catch (error) {
        console.error('Error saving recent chat:', error);
      }
    }

    // Clear messages and save empty state
    setMessages([]);
    await saveChatHistory([]);
    toast.success('Chat reset');
  };

  const loadRecentChats = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/vero-recent-chats`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.chats && Array.isArray(data.chats)) {
          // Restore chats with proper date objects
          const restoredChats = data.chats.map((chat: any) => ({
            ...chat,
            timestamp: new Date(chat.timestamp)
          }));
          setRecentChats(restoredChats);
        }
      }
    } catch (error) {
      console.error('Error loading recent chats:', error);
    }
  };

  const handleDeleteRecentChat = async (chatId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/vero-recent-chats/${chatId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        setRecentChats(prev => prev.filter(chat => chat.id !== chatId));
        toast.success('Chat deleted');
      }
    } catch (error) {
      console.error('Error deleting recent chat:', error);
      toast.error('Failed to delete chat');
    }
  };

  const handleLoadRecentChat = (chat: any) => {
    // Restore messages from the selected chat
    if (chat.messages && Array.isArray(chat.messages)) {
      const restoredMessages = chat.messages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
      setMessages(restoredMessages);
      saveChatHistory(restoredMessages);
      toast.success('Chat loaded');
    }
  };

  // Load recent chats on mount
  useEffect(() => {
    loadRecentChats();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="w-full mb-6"
    >
      <div className="bg-white border border-[#5e6c5b]/30 rounded-2xl overflow-hidden shadow-sm">
        {/* Chat Header */}
        <div 
          className="px-4 py-3 border-b border-[#5e6c5b]/20"
          style={{
            background: 'linear-gradient(135deg, #f8faf9 0%, #e8ede7 100%)'
          }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#5e6c5b] animate-pulse" />
            <p 
              className="text-[#162a2c] text-[12px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em',
                fontWeight: 500
              }}
            >
              Chat with Vero
            </p>
            <Sparkles className="size-3 text-[#5e6c5b] ml-auto" />
            {messages.length > 0 && (
              <button
                onClick={handleResetChat}
                className="ml-2 text-[#686867] hover:text-[#5e6c5b] transition-colors"
                title="Reset chat"
              >
                <RotateCcw className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Messages Area */}
        <div className="h-[500px] overflow-y-auto p-4 space-y-3 bg-[#E9F0F1]/30">
          {messages.length === 0 && (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-[280px]">
                <Sparkles className="size-8 text-[#5e6c5b]/40 mx-auto mb-3" />
                <p 
                  className="text-[#686867] text-[13px] mb-2"
                  style={{ 
                    fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                    letterSpacing: '0.02em',
                    fontWeight: 500
                  }}
                >
                  Ask me anything about your finances
                </p>
                <div className="space-y-2 text-left">
                  <motion.div 
                    className="bg-white border border-[#686867]/20 rounded-lg p-2 text-[#686867] text-[11px] cursor-pointer hover:bg-[#E9F0F1] hover:border-[#5e6c5b]/40 transition-all"
                    style={{ 
                      fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                      letterSpacing: '0.02em'
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setInputValue('Give me a recap on my spending last week');
                      setTimeout(() => inputRef.current?.focus(), 100);
                    }}
                  >
                    "Give me a recap on my spending last week"
                  </motion.div>
                  <motion.div 
                    className="bg-white border border-[#686867]/20 rounded-lg p-2 text-[#686867] text-[11px] cursor-pointer hover:bg-[#E9F0F1] hover:border-[#5e6c5b]/40 transition-all"
                    style={{ 
                      fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                      letterSpacing: '0.02em'
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setInputValue('Help me plan a savings goal');
                      setTimeout(() => inputRef.current?.focus(), 100);
                    }}
                  >
                    "Help me plan a savings goal"
                  </motion.div>
                  <motion.div 
                    className="bg-white border border-[#686867]/20 rounded-lg p-2 text-[#686867] text-[11px] cursor-pointer hover:bg-[#E9F0F1] hover:border-[#5e6c5b]/40 transition-all"
                    style={{ 
                      fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                      letterSpacing: '0.02em'
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setInputValue('Show me how my investments can grow');
                      setTimeout(() => inputRef.current?.focus(), 100);
                    }}
                  >
                    "Show me how my investments can grow"
                  </motion.div>
                </div>
              </div>
            </div>
          )}

          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.sender === 'user' ? (
                  <div className="max-w-[75%] px-3 py-2 rounded-2xl bg-[#5e6c5b] text-white rounded-br-sm">
                    <p 
                      className="text-[13px] leading-relaxed"
                      style={{ 
                        fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                        letterSpacing: '0.02em'
                      }}
                    >
                      {message.text}
                    </p>
                  </div>
                ) : (
                  <div className="max-w-[85%]">
                    {message.type === 'text' || !message.type ? (
                      <div className="bg-white border border-[#686867]/20 text-[#162a2c] px-3 py-2 rounded-2xl rounded-bl-sm">
                        <p 
                          className="text-[13px] leading-relaxed whitespace-pre-line"
                          style={{ 
                            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                            letterSpacing: '0.02em'
                          }}
                        >
                          {message.text}
                        </p>
                      </div>
                    ) : message.type === 'savings-calculator' ? (
                      <SavingsCalculatorCard 
                        onCalculate={handleSavingsCalculation}
                        introText={message.text}
                      />
                    ) : message.type === 'compound-calculator' ? (
                      <CompoundCalculatorCard 
                        onCalculate={handleCompoundCalculation}
                        introText={message.text}
                      />
                    ) : message.type === 'savings-result' ? (
                      <SavingsResultCard data={message.data} />
                    ) : message.type === 'compound-result' ? (
                      <CompoundResultCard data={message.data} />
                    ) : null}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-[#686867]/20 px-4 py-2 rounded-2xl rounded-bl-sm">
                <div className="flex items-center gap-1">
                  <div 
                    className="w-2 h-2 rounded-full bg-[#5e6c5b] animate-bounce"
                    style={{ animationDelay: '0ms' }}
                  />
                  <div 
                    className="w-2 h-2 rounded-full bg-[#5e6c5b] animate-bounce"
                    style={{ animationDelay: '150ms' }}
                  />
                  <div 
                    className="w-2 h-2 rounded-full bg-[#5e6c5b] animate-bounce"
                    style={{ animationDelay: '300ms' }}
                  />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 border-t border-[#686867]/20 bg-white">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask Vero anything..."
              className="flex-1 bg-[#E9F0F1] border border-[#686867]/20 rounded-full px-4 py-2.5 text-[13px] text-[#162a2c] placeholder:text-[#686867]/60 focus:outline-none focus:border-[#5e6c5b]/50 transition-colors"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            />
            <Button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="bg-[#5e6c5b] hover:bg-[#4a5548] text-white rounded-full w-10 h-10 p-0 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Chats */}
      <motion.div
        className="mt-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <h3
          className="text-[#162a2c] mb-3 text-[14px]"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em',
            fontWeight: 500
          }}
        >
          Recent Chats
        </h3>
        
        {recentChats.length > 0 ? (
          <div className="space-y-2">
            {recentChats.slice(0, 5).map((chat, index) => (
              <motion.div
                key={chat.id}
                className="bg-white border border-[#686867]/20 rounded-lg p-3 cursor-pointer hover:bg-[#E9F0F1]/30 transition-colors group"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.5 + index * 0.1, duration: 0.3 }}
                onClick={() => handleLoadRecentChat(chat)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-[#162a2c] text-[13px] truncate"
                      style={{ 
                        fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                        letterSpacing: '0.02em'
                      }}
                    >
                      {chat.preview}
                    </p>
                    <p
                      className="text-[#686867] text-[11px] mt-0.5"
                      style={{ 
                        fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                        letterSpacing: '0.02em'
                      }}
                    >
                      {chat.timestamp.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteRecentChat(chat.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-[#686867] hover:text-[#ffa47d] transition-all"
                    title="Delete chat"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#686867]/20 rounded-lg p-4 text-center">
            <p
              className="text-[#686867] text-[13px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              No recent chats yet
            </p>
            <p
              className="text-[#686867]/60 text-[11px] mt-1"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              Your previous conversations will appear here
            </p>
          </div>
        )}
      </motion.div>

      {/* AI Disclaimer */}
      <motion.div
        className="mt-6 bg-[#E9F0F1]/50 border border-[#686867]/15 rounded-lg p-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <p
          className="text-[#686867] text-[11px] leading-relaxed"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em'
          }}
        >
          The AI features within this app, including insights, suggestions, and responses generated by Vero, are provided for general informational purposes only. They are not intended to constitute financial, legal, or professional advice. While we strive for accuracy, the AI may at times produce incomplete or incorrect information.
        </p>
      </motion.div>
    </motion.div>
  );
}

// Savings Calculator Card Component
function SavingsCalculatorCard({ onCalculate, introText }: { onCalculate: (desc: string, amount: string, date: string) => void; introText: string }) {
  const [goalDescription, setGoalDescription] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');

  return (
    <Card className="bg-white border-[#5e6c5b]/30 p-4 w-full">
      <div className="flex items-center gap-2 mb-3">
        <Target className="size-4 text-[#5e6c5b]" />
        <p 
          className="text-[#162a2c] text-[13px]"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em'
          }}
        >
          {introText}
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <div 
            className="absolute left-3 top-2 text-[11px] text-[#686867] z-10"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            What's your goal?
          </div>
          <input
            type="text"
            placeholder="e.g., Vacation, Gifts, Car"
            value={goalDescription}
            onChange={(e) => setGoalDescription(e.target.value)}
            className="w-full h-[50px] px-3 pt-5 pb-2 bg-white border border-[#686867]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5e6c5b]/50 text-[13px]"
            style={{ fontFamily: "'Helvetica World', 'Helvetica', sans-serif" }}
          />
        </div>

        <div className="relative">
          <div 
            className="absolute left-3 top-2 text-[11px] text-[#686867] z-10"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            How much do you need?
          </div>
          <div className="relative">
            <span className="absolute left-3 top-[22px] text-[#686867]">$</span>
            <input
              type="number"
              placeholder="5000"
              value={goalAmount}
              onChange={(e) => setGoalAmount(e.target.value)}
              className="w-full h-[50px] pl-7 pr-3 pt-5 pb-2 bg-white border border-[#686867]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5e6c5b]/50 text-[13px]"
              style={{ fontFamily: "'Helvetica World', 'Helvetica', sans-serif" }}
            />
          </div>
        </div>

        <div className="relative">
          <div 
            className="absolute left-3 top-2 text-[11px] text-[#686867] z-10"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            Target date
          </div>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full h-[50px] px-3 pt-5 pb-2 bg-white border border-[#686867]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5e6c5b]/50 text-[13px]"
            style={{ fontFamily: "'Helvetica World', 'Helvetica', sans-serif" }}
          />
        </div>

        <Button
          onClick={() => onCalculate(goalDescription, goalAmount, targetDate)}
          disabled={!goalAmount || !targetDate}
          className="w-full bg-[#5e6c5b] text-white hover:bg-[#4a5548] transition-colors disabled:opacity-40"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em'
          }}
        >
          <Calculator className="size-4 mr-2" />
          Calculate Plan
        </Button>
      </div>
    </Card>
  );
}

// Compound Calculator Card Component
function CompoundCalculatorCard({ onCalculate, introText }: { onCalculate: (monthly: string, rate: string, years: string) => void; introText: string }) {
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [annualReturn, setAnnualReturn] = useState('');
  const [years, setYears] = useState('');

  return (
    <Card className="bg-white border-[#5e6c5b]/30 p-4 w-full">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="size-4 text-[#5e6c5b]" />
        <p 
          className="text-[#162a2c] text-[13px]"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em'
          }}
        >
          {introText}
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <div 
            className="absolute left-3 top-2 text-[11px] text-[#686867] z-10"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            Monthly contribution
          </div>
          <div className="relative">
            <span className="absolute left-3 top-[22px] text-[#686867]">$</span>
            <input
              type="number"
              placeholder="100"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(e.target.value)}
              className="w-full h-[50px] pl-7 pr-3 pt-5 pb-2 bg-white border border-[#686867]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5e6c5b]/50 text-[13px]"
              style={{ fontFamily: "'Helvetica World', 'Helvetica', sans-serif" }}
            />
          </div>
        </div>

        <div className="relative">
          <div 
            className="absolute left-3 top-2 text-[11px] text-[#686867] z-10"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            Expected annual return
          </div>
          <div className="relative">
            <input
              type="number"
              placeholder="7"
              step="0.1"
              value={annualReturn}
              onChange={(e) => setAnnualReturn(e.target.value)}
              className="w-full h-[50px] px-3 pt-5 pb-2 pr-8 bg-white border border-[#686867]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5e6c5b]/50 text-[13px]"
              style={{ fontFamily: "'Helvetica World', 'Helvetica', sans-serif" }}
            />
            <span className="absolute right-3 top-[22px] text-[#686867]">%</span>
          </div>
        </div>

        <div className="relative">
          <div 
            className="absolute left-3 top-2 text-[11px] text-[#686867] z-10"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            Time period
          </div>
          <div className="relative">
            <input
              type="number"
              placeholder="20"
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className="w-full h-[50px] px-3 pt-5 pb-2 pr-16 bg-white border border-[#686867]/30 rounded-md focus:outline-none focus:ring-2 focus:ring-[#5e6c5b]/50 text-[13px]"
              style={{ fontFamily: "'Helvetica World', 'Helvetica', sans-serif" }}
            />
            <span className="absolute right-3 top-[22px] text-[#686867]">years</span>
          </div>
        </div>

        <Button
          onClick={() => onCalculate(monthlyContribution, annualReturn, years)}
          disabled={!monthlyContribution || !annualReturn || !years}
          className="w-full bg-[#5e6c5b] text-white hover:bg-[#4a5448] transition-colors disabled:opacity-40"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em'
          }}
        >
          <TrendingUp className="size-4 mr-2" />
          Calculate Growth
        </Button>
      </div>
    </Card>
  );
}

// Savings Result Card Component
function SavingsResultCard({ data }: { data: SavingsResult }) {
  const [isSavingBudget, setIsSavingBudget] = useState(false);
  const [budgetSaved, setBudgetSaved] = useState(false);

  const handleSaveAsBudget = async () => {
    if (!data.goalDescription) {
      toast.error('Please provide a goal description to save as budget');
      return;
    }

    setIsSavingBudget(true);
    try {
      // Create a unique budget ID based on goal description
      const budgetId = `vero-${data.goalDescription.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
      
      const budgetData = {
        [budgetId]: {
          budget: data.monthlyAmount,
          spent: 0,
          updatedAt: Date.now(),
          icon: '🎯',
          name: data.goalDescription,
          groupName: 'Savings Goals',
          groupColor: '#5e6c5b',
          targetDate: data.targetDate,
          targetAmount: data.targetAmount,
          totalMonths: data.totalMonths
        }
      };

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-f858851b/budgets`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ budgets: budgetData })
        }
      );

      if (response.ok) {
        setBudgetSaved(true);
        toast.success(`${data.goalDescription} budget saved! Check your Insights page.`);
      } else {
        const errorText = await response.text();
        console.error('Error saving budget:', errorText);
        toast.error('Failed to save budget. Please try again.');
      }
    } catch (error) {
      console.error('Error saving budget:', error);
      toast.error('Failed to save budget. Please try again.');
    } finally {
      setIsSavingBudget(false);
    }
  };

  return (
    <Card className="bg-white border-[#5e6c5b]/30 p-4 w-full">
      <div className="flex items-start gap-2 mb-3">
        <Sparkles className="size-5 text-[#5e6c5b] mt-1 flex-shrink-0" />
        <div>
          <h3 
            className="text-[#162a2c] text-[14px] mb-1"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em',
              fontWeight: 500
            }}
          >
            Your Personalized Savings Plan
          </h3>
          {data.goalDescription && (
            <p 
              className="text-[#686867] text-[12px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              Goal: {data.goalDescription}
            </p>
          )}
        </div>
      </div>

      {/* Monthly Savings Display */}
      <div className="bg-gradient-to-br from-[#5e6c5b] to-[#5e6c5b]/80 rounded-xl p-4 mb-3">
        <div className="flex items-center justify-between">
          <div>
            <p 
              className="text-white/80 text-[10px] mb-1"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              Save monthly
            </p>
            <p 
              className="text-white text-[24px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em',
                fontWeight: 500
              }}
            >
              ${data.monthlyAmount.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p 
              className="text-white/80 text-[10px] mb-1"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              For {data.totalMonths} months
            </p>
            <div className="flex items-center gap-1 justify-end">
              <Calendar className="size-3 text-white/80" />
              <p 
                className="text-white text-[12px]"
                style={{ 
                  fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                  letterSpacing: '0.02em'
                }}
              >
                {new Date(data.targetDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Save as Budget Button */}
      {!budgetSaved ? (
        <Button
          onClick={handleSaveAsBudget}
          disabled={isSavingBudget || !data.goalDescription}
          className="w-full mb-3 bg-[#5e6c5b] text-white hover:bg-[#4a5548] transition-colors disabled:opacity-40"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em'
          }}
        >
          <Plus className="size-4 mr-2" />
          {isSavingBudget ? 'Saving...' : 'Save as Monthly Budget'}
        </Button>
      ) : (
        <div className="w-full mb-3 bg-[#5e6c5b]/10 border border-[#5e6c5b]/30 text-[#5e6c5b] px-4 py-2 rounded-md flex items-center justify-center gap-2">
          <Target className="size-4" />
          <span 
            className="text-[13px]"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em',
              fontWeight: 500
            }}
          >
            Budget Saved!
          </span>
        </div>
      )}

      {/* Tips */}
      <div className="flex items-start gap-2 mb-2">
        <Lightbulb className="size-4 text-[#ffa47d] mt-1 flex-shrink-0" />
        <h4 
          className="text-[#162a2c] text-[12px]"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em',
            fontWeight: 500
          }}
        >
          Smart Saving Tips
        </h4>
      </div>

      <div className="space-y-2">
        {data.tips.slice(0, 3).map((tip, index) => (
          <div
            key={index}
            className="flex items-start gap-2 bg-[#E9F0F1] p-2 rounded-md"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-[#5e6c5b] mt-1.5 flex-shrink-0" />
            <p 
              className="text-[#686867] text-[11px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              {tip}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
}

// Compound Result Card Component
function CompoundResultCard({ data }: { data: CompoundResult }) {
  return (
    <Card className="bg-white border-[#5e6c5b]/30 p-4 w-full">
      <div className="flex items-start gap-2 mb-3">
        <Sparkles className="size-5 text-[#5e6c5b] mt-1 flex-shrink-0" />
        <h3 
          className="text-[#162a2c] text-[14px]"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em',
            fontWeight: 500
          }}
        >
          Your Investment Growth
        </h3>
      </div>

      {/* Total Value Display */}
      <div className="bg-gradient-to-br from-[#5e6c5b] to-[#5e6c5b]/80 rounded-xl p-4 mb-3">
        <div className="text-center mb-3">
          <p 
            className="text-white/80 text-[10px] mb-1"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em'
            }}
          >
            Future Value
          </p>
          <p 
            className="text-white text-[28px]"
            style={{ 
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              letterSpacing: '0.02em',
              fontWeight: 500
            }}
          >
            ${data.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/20">
          <div>
            <p 
              className="text-white/70 text-[10px] mb-1"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              Your contributions
            </p>
            <p 
              className="text-white text-[13px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              ${data.totalContributions.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p 
              className="text-white/70 text-[10px] mb-1"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              Interest earned
            </p>
            <p 
              className="text-white text-[13px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              ${data.totalInterest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      {/* Year Breakdown */}
      <h4 
        className="text-[#162a2c] text-[12px] mb-2"
        style={{ 
          fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
          letterSpacing: '0.02em',
          fontWeight: 500
        }}
      >
        Growth Timeline (Last 5 Years)
      </h4>
      <div className="space-y-2">
        {data.yearByYearBreakdown.map((yearData, index) => (
          <div
            key={yearData.year}
            className="bg-[#E9F0F1] p-2 rounded-md"
          >
            <div className="flex items-center justify-between mb-0.5">
              <p 
                className="text-[#162a2c] text-[12px]"
                style={{ 
                  fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                  letterSpacing: '0.02em',
                  fontWeight: 500
                }}
              >
                Year {yearData.year}
              </p>
              <p 
                className="text-[#5e6c5b] text-[13px]"
                style={{ 
                  fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                  letterSpacing: '0.02em',
                  fontWeight: 500
                }}
              >
                ${yearData.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <p 
              className="text-[#686867] text-[10px]"
              style={{ 
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                letterSpacing: '0.02em'
              }}
            >
              Interest: ${yearData.interest.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        ))}
      </div>

      {/* Tip */}
      <div className="bg-[#ffe8dc] p-3 rounded-md flex items-start gap-2 mt-3">
        <Lightbulb className="size-4 text-[#ffa47d] mt-0.5 flex-shrink-0" />
        <p 
          className="text-[#686867] text-[11px]"
          style={{ 
            fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            letterSpacing: '0.02em'
          }}
        >
          The power of compound interest means your money grows exponentially over time.
        </p>
      </div>
    </Card>
  );
}
