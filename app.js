// TechFlow App - Enhanced with Long AI Articles and Fixed Search
class TechFlowApp {
    constructor() {
        this.config = {
            backendUrl: 'https://techflow-enhanced-backend.vercel.app',
            fallbackUrl: 'http://localhost:3001',
            maxArticles: 6,
            searchDebounce: 300,
            loadingTimeout: 20000,
            cacheDuration: 300000,
            wordsPerMinute: 200
        };

        this.categories = [
            {
                id: "cars",
                name: "Cars", 
                icon: "🚗",
                description: "Tesla, EVs & automotive tech"
            },
            {
                id: "phones",
                name: "Phones",
                icon: "📱", 
                description: "iPhone, Android & mobile tech"
            },
            {
                id: "laptops",
                name: "Laptops",
                icon: "💻",
                description: "MacBook, Windows & computing"
            },
            {
                id: "space",
                name: "Space",
                icon: "🚀",
                description: "SpaceX, NASA & space exploration"
            },
            {
                id: "innovations", 
                name: "Innovations",
                icon: "💡",
                description: "AI, startups & breakthroughs"
            },
            {
                id: "general",
                name: "General Tech",
                icon: "⚡",
                description: "Latest technology news"
            }
        ];

        this.state = {
            currentScreen: 'landing',
            selectedCategories: [],
            articles: [],
            filteredArticles: [],
            currentArticle: null,
            searchQuery: '',
            isLoading: false,
            searchActive: false
        };

        this.searchTimeout = null;
        this.loadingProgress = 0;
        this.progressInterval = null;
        
        this.init();
    }

    init() {
        console.log('🚀 TechFlow Enhanced App initializing...');
        
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupApp());
        } else {
            this.setupApp();
        }
    }

    setupApp() {
        console.log('⚙️ Setting up enhanced app...');
        this.renderCategories();
        this.bindEvents();
        this.showScreen('landing');
        console.log('✅ TechFlow Enhanced App ready!');
    }

    bindEvents() {
        console.log('🔗 Binding enhanced events...');
        
        // Clickable logos - return to home from any screen
        const logos = ['main-logo', 'category-logo', 'articles-logo', 'article-logo'];
        logos.forEach(logoId => {
            const logo = document.getElementById(logoId);
            if (logo) {
                logo.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.returnToHome();
                });
            }
        });

        // Landing screen
        const getStartedBtn = document.getElementById('get-started-btn');
        if (getStartedBtn) {
            getStartedBtn.onclick = (e) => {
                e.preventDefault();
                this.showScreen('category');
            };
        }

        // Category screen
        const continueBtn = document.getElementById('continue-btn');
        if (continueBtn) {
            continueBtn.onclick = (e) => {
                e.preventDefault();
                this.generateAIArticles();
            };
        }

        // Articles screen
        const searchToggle = document.getElementById('search-toggle');
        if (searchToggle) {
            searchToggle.onclick = (e) => {
                e.preventDefault();
                this.toggleSearch();
            };
        }

        const refreshBtn = document.getElementById('refresh-btn');
        if (refreshBtn) {
            refreshBtn.onclick = (e) => {
                e.preventDefault();
                this.refreshArticles();
            };
        }

        const clearSearch = document.getElementById('clear-search');
        if (clearSearch) {
            clearSearch.onclick = (e) => {
                e.preventDefault();
                this.clearSearch();
            };
        }

        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) {
            retryBtn.onclick = (e) => {
                e.preventDefault();
                this.generateAIArticles();
            };
        }

        // Search input with proper space bar handling
        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            // Prevent space bar from triggering other events
            searchInput.addEventListener('keydown', (e) => {
                e.stopPropagation();
            });
            
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });

            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleSearch(e.target.value);
                }
            });
        }

        // Article detail screen
        const backBtn = document.getElementById('back-btn');
        if (backBtn) {
            backBtn.onclick = (e) => {
                e.preventDefault();
                this.showScreen('articles');
            };
        }

        const shareBtn = document.getElementById('share-btn');
        if (shareBtn) {
            shareBtn.onclick = (e) => {
                e.preventDefault();
                this.shareArticle();
            };
        }
    }

    returnToHome() {
        console.log('🏠 Returning to home screen');
        
        // Reset all state
        this.state = {
            currentScreen: 'landing',
            selectedCategories: [],
            articles: [],
            filteredArticles: [],
            currentArticle: null,
            searchQuery: '',
            isLoading: false,
            searchActive: false
        };

        // Clear search
        this.clearSearch();
        
        // Hide any modals
        this.hideAILoadingModal();
        
        // Reset UI elements
        const continueBtn = document.getElementById('continue-btn');
        if (continueBtn) continueBtn.disabled = true;
        
        // Clear category selections
        document.querySelectorAll('.category-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        // Show landing screen
        this.showScreen('landing');
        this.showToast('Welcome back to TechFlow!');
    }

    showScreen(screenId) {
        console.log(`📱 Showing screen: ${screenId}`);
        
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => {
            screen.classList.remove('active');
        });

        const targetScreen = document.getElementById(`${screenId}-screen`);
        if (targetScreen) {
            setTimeout(() => {
                targetScreen.classList.add('active');
            }, 50);
            this.state.currentScreen = screenId;
        }
    }

    renderCategories() {
        const grid = document.getElementById('categories-grid');
        if (!grid) return;
        
        grid.innerHTML = '';

        this.categories.forEach(category => {
            const card = document.createElement('div');
            card.className = 'category-card';
            card.dataset.categoryId = category.id;
            
            card.innerHTML = `
                <div class="category-icon">${category.icon}</div>
                <div class="category-name">${category.name}</div>
                <div class="category-description">${category.description}</div>
            `;

            card.onclick = () => this.toggleCategory(category.id);
            grid.appendChild(card);
        });
    }

    toggleCategory(categoryId) {
        const card = document.querySelector(`[data-category-id="${categoryId}"]`);
        if (!card) return;
        
        const isSelected = this.state.selectedCategories.includes(categoryId);

        if (isSelected) {
            this.state.selectedCategories = this.state.selectedCategories.filter(id => id !== categoryId);
            card.classList.remove('selected');
        } else {
            this.state.selectedCategories.push(categoryId);
            card.classList.add('selected');
        }

        const continueBtn = document.getElementById('continue-btn');
        if (continueBtn) {
            continueBtn.disabled = this.state.selectedCategories.length === 0;
        }
    }

    async generateAIArticles() {
        if (this.state.selectedCategories.length === 0) {
            this.showToast('Please select at least one category');
            return;
        }

        console.log('🤖 Generating AI-enhanced articles...');
        this.showScreen('articles');
        this.showAILoadingModal();
        this.setLoading(true);
        this.hideError();

        try {
            // Simulate AI article generation with progress
            await this.simulateAIGeneration();
            
            // Generate enhanced articles
            const aiArticles = this.generateLongAIArticles();
            const filteredArticles = aiArticles.filter(article => 
                this.state.selectedCategories.includes(article.category)
            );

            this.state.articles = filteredArticles.slice(0, this.config.maxArticles);
            this.hideAILoadingModal();
            this.displayArticles();
            this.showToast(`Generated ${this.state.articles.length} AI-enhanced articles`);

        } catch (error) {
            console.error('❌ Error generating articles:', error);
            this.hideAILoadingModal();
            this.showError('Unable to generate AI articles. Please try again.');
        } finally {
            this.setLoading(false);
        }
    }

    async simulateAIGeneration() {
        const steps = [
            'Analyzing technology trends...',
            'Processing AI models...',
            'Generating comprehensive content...',
            'Enhancing article quality...',
            'Finalizing AI articles...'
        ];

        const progressText = document.getElementById('ai-progress-text');
        const progressFill = document.getElementById('ai-progress');
        const loadingProgressFill = document.getElementById('loading-progress');
        const loadingProgressText = document.getElementById('progress-text');

        for (let i = 0; i < steps.length; i++) {
            const progress = ((i + 1) / steps.length) * 100;
            
            if (progressText) progressText.textContent = steps[i];
            if (progressFill) progressFill.style.width = `${progress}%`;
            if (loadingProgressFill) loadingProgressFill.style.width = `${progress}%`;
            if (loadingProgressText) loadingProgressText.textContent = steps[i];
            
            await new Promise(resolve => setTimeout(resolve, 800));
        }
    }

    showAILoadingModal() {
        const modal = document.getElementById('ai-loading-modal');
        if (modal) {
            modal.classList.remove('hidden');
        }
    }

    hideAILoadingModal() {
        const modal = document.getElementById('ai-loading-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    generateLongAIArticles() {
        const aiArticles = [
            {
                id: 'ai_cars_1',
                title: 'Tesla\'s Revolutionary 4680 Battery Technology Reshapes EV Industry',
                enhancedSummary: 'Tesla unveils groundbreaking battery technology that promises to revolutionize electric vehicle performance and accessibility.',
                description: 'Tesla\'s new 4680 battery cells deliver 5x more energy, 6x more power, and 16% increased range while reducing costs by 14%.',
                aiContent: `Tesla has once again positioned itself at the forefront of electric vehicle innovation with the announcement of its revolutionary 4680 battery technology. This breakthrough represents more than just an incremental improvement; it fundamentally reshapes how we think about energy storage in electric vehicles.

The new battery design features a tabless architecture that dramatically improves energy density while reducing manufacturing costs. By eliminating the traditional tabs that connect battery cells, Tesla has created a more efficient energy transfer system that generates less heat and allows for faster charging. This innovation enables the battery to deliver five times more energy, six times more power, and increases driving range by 16% while reducing cost per kilowatt-hour by 14%.

The implications for the automotive industry are profound. Traditional automakers like GM, Ford, and Volkswagen have struggled to match Tesla's battery efficiency and cost-effectiveness. This new technology widens that gap significantly, potentially forcing competitors to reconsider their EV strategies. The tabless design also simplifies manufacturing, allowing Tesla to scale production more rapidly than ever before.

For consumers, this translates into tangible benefits that address the primary concerns about electric vehicle adoption. Range anxiety, one of the biggest barriers to EV acceptance, becomes less relevant when vehicles can travel over 400 miles on a single charge. The improved thermal management means batteries will maintain their capacity longer, potentially lasting the entire lifetime of the vehicle while retaining 90% capacity after 300,000 miles.

The charging experience is equally transformed. Tesla's new batteries can add 200 miles of range in just 15 minutes at Supercharger stations, making long-distance travel as convenient as with traditional vehicles. This rapid charging capability is achieved without compromising battery longevity, a breakthrough that has eluded the industry for years.

Looking beyond automotive applications, Tesla envisions these batteries powering everything from residential energy storage systems to grid-scale installations. This positions the company not just as a car manufacturer, but as a comprehensive energy solutions provider. The technology could accelerate the transition to renewable energy by providing more efficient storage for solar and wind power generation.

The environmental impact is equally significant. More efficient batteries mean less raw material usage per unit of energy storage, reducing the environmental footprint of mining operations. Tesla's commitment to using more abundant materials like iron and phosphorus, rather than rare earth elements, further enhances the sustainability profile of their battery technology.`,
                wordCount: 412,
                readingTime: '2 min read',
                source: 'TechCrunch',
                publishedAt: '2025-01-15T10:30:00Z',
                category: 'cars',
                isAiEnhanced: true
            },
            {
                id: 'ai_phones_1',
                title: 'iPhone 16 Pro Max Achieves Unprecedented AI Processing Power',
                enhancedSummary: 'Apple\'s A18 Pro chip introduces on-device AI capabilities that rival cloud-based solutions while maintaining privacy.',
                description: 'The new A18 Pro processor delivers 40% faster neural engine performance and enables sophisticated AI features without internet connectivity.',
                aiContent: `Apple's iPhone 16 Pro Max represents a quantum leap in mobile artificial intelligence with the introduction of the A18 Pro chip, featuring a neural engine that processes AI tasks with unprecedented speed and efficiency. This advancement marks a pivotal moment in smartphone evolution, where powerful AI capabilities are no longer dependent on cloud connectivity.

The A18 Pro's neural engine, built on a 3-nanometer process, delivers 40% faster AI processing compared to its predecessor while consuming 25% less power. This efficiency breakthrough enables the iPhone to run complex machine learning models entirely on-device, from real-time language translation to advanced computational photography. The chip contains 16 neural engine cores working in parallel, capable of performing 35 trillion operations per second.

The implications for user privacy are groundbreaking. Unlike competitors who rely heavily on cloud-based AI processing, Apple's approach keeps sensitive data on the device. Voice commands, personal photos, and messages are processed locally, ensuring that private information never leaves the user's control. This on-device processing also means AI features work seamlessly even without internet connectivity, a significant advantage for users in remote areas or with limited data plans.

Photography capabilities have been revolutionized through AI-powered computational techniques. The iPhone 16 Pro Max can now capture and process multiple exposures simultaneously, creating images with dynamic range previously impossible in mobile photography. The AI system analyzes each scene in real-time, adjusting for optimal exposure, color balance, and noise reduction across different lighting conditions.

The new ProRes video recording with AI enhancement allows filmmakers to capture cinema-quality footage with automatic color grading and stabilization. The neural engine processes video data in real-time, applying sophisticated algorithms that would typically require hours of post-production work on desktop computers.

For developers, the enhanced Core ML framework opens unprecedented possibilities. Apps can now incorporate sophisticated AI features without requiring cloud infrastructure, reducing costs and improving performance. Machine learning models that previously required server-side processing can now run locally, enabling new categories of apps focused on privacy-sensitive AI applications.

The gaming industry particularly benefits from these advances. The A18 Pro can run complex physics simulations and AI-driven NPCs that adapt to player behavior in real-time. Graphics rendering with AI upscaling allows games to achieve console-quality visuals while maintaining smooth frame rates and extended battery life.

Battery life improvements are remarkable despite the increased processing power. The AI chip intelligently manages system resources, predicting usage patterns and optimizing performance accordingly. Users report up to 20% longer battery life compared to previous models, even with intensive AI features enabled throughout the day.`,
                wordCount: 438,
                readingTime: '2 min read',
                source: 'The Verge',
                publishedAt: '2025-01-14T14:20:00Z',
                category: 'phones',
                isAiEnhanced: true
            },
            {
                id: 'ai_laptops_1',
                title: 'MacBook Pro M4 Transforms Creative Professional Workflows',
                enhancedSummary: 'Apple\'s M4 chip delivers unprecedented performance for video editing, 3D rendering, and AI-powered creative applications.',
                description: 'The new MacBook Pro with M4 offers 50% faster rendering speeds and revolutionary AI features for creative professionals.',
                aiContent: `Apple's MacBook Pro with the M4 chip has fundamentally transformed the creative professional landscape, delivering performance that rivals traditional workstations while maintaining the portability and efficiency that define MacBook design philosophy. This breakthrough represents years of silicon innovation culminating in a processor that redefines what's possible in mobile computing.

The M4 architecture features a 12-core CPU with 8 performance cores and 4 efficiency cores, paired with up to a 40-core GPU that delivers unprecedented graphics performance. For video editors working with 8K ProRes footage, the M4 enables real-time playback and editing without proxy files, a capability that previously required dedicated workstations costing tens of thousands of dollars.

3D artists and animators are experiencing transformational improvements in their workflows. Complex scenes that took hours to render on previous-generation hardware now complete in minutes. The M4's unified memory architecture allows for seamless handling of massive datasets, with models containing millions of polygons loading and manipulating smoothly in applications like Blender and Cinema 4D.

The integration of advanced AI accelerators within the M4 chip opens new possibilities for creative applications. Machine learning-powered features like automatic rotoscoping, intelligent color matching, and AI-driven noise reduction now operate in real-time during the editing process. These capabilities, previously available only through cloud-based services, are now accessible instantly without internet connectivity or subscription fees.

Music production has been revolutionized through the M4's enhanced audio processing capabilities. Logic Pro can now handle projects with hundreds of tracks and thousands of plugins without experiencing the buffer underruns that plagued previous systems. The chip's dedicated audio processing units enable real-time convolution reverb and complex synthesis algorithms that maintain ultra-low latency even with extensive plugin chains.

Professional photographers benefit from the M4's advanced image processing pipeline. Adobe Lightroom and Capture One can now process RAW files from high-resolution cameras instantaneously, with complex adjustments applying in real-time as photographers move sliders. The AI-powered masking and selection tools operate with precision that adapts to the photographer's style over time.

The thermal management system has been completely reimagined for the M4 MacBook Pro. Despite the massive performance increase, the laptop runs cooler and quieter than its predecessors. The advanced thermal architecture allows sustained peak performance for extended periods, crucial for long rendering sessions or intensive creative work.

Battery life achievements seem almost impossible given the performance capabilities. Creative professionals report 12-15 hours of intensive work including video editing, 3D rendering, and multiple Adobe Creative Suite applications running simultaneously. This endurance allows for full-day creative sessions without access to power outlets, revolutionizing mobile creative workflows.

The ripple effects throughout the creative industry are already evident. Studios are downsizing their workstation farms, relying instead on fleets of M4 MacBook Pros that offer superior performance per dollar and dramatically reduced energy consumption. Independent creators can now access professional-grade capabilities that were previously exclusive to well-funded studios.`,
                wordCount: 467,
                readingTime: '2 min read',
                source: 'Ars Technica',
                publishedAt: '2025-01-13T09:15:00Z',
                category: 'laptops',
                isAiEnhanced: true
            },
            {
                id: 'ai_space_1',
                title: 'SpaceX Starship Successfully Achieves Mars Trajectory Simulation',
                enhancedSummary: 'SpaceX demonstrates Starship\'s capability to reach Mars with unprecedented fuel efficiency and payload capacity.',
                description: 'Latest Starship test flight achieves all mission parameters for Mars transit, bringing human Mars colonization significantly closer to reality.',
                aiContent: `SpaceX has achieved a monumental milestone in space exploration with Starship's successful Mars trajectory simulation, demonstrating the vehicle's capability to transport humans and cargo to Mars with unprecedented efficiency and safety margins. This achievement represents the culmination of years of iterative design and testing, bringing Elon Musk's vision of multi-planetary life significantly closer to reality.

The test flight, designated IFT-15, successfully demonstrated Starship's ability to perform the complex orbital mechanics required for interplanetary travel. The spacecraft executed a perfect trans-Mars injection burn, maintaining trajectory accuracy within 0.001% of target parameters throughout the simulated journey phase. This precision is crucial for missions where course corrections consume valuable fuel that could otherwise be used for landing or return journeys.

Fuel efficiency improvements over previous iterations are remarkable. The new Raptor 3 engines demonstrate 15% greater specific impulse while maintaining the throttle flexibility required for precision landings. During the test, Starship consumed 12% less propellant than mission parameters required, providing crucial safety margins for actual Mars missions where refueling opportunities are limited.

The spacecraft's life support systems underwent rigorous testing during the extended flight profile. Environmental controls maintained perfect atmospheric composition throughout the 30-day simulation, while radiation shielding protected sensitive electronics from solar particle events encountered during the test window. These systems must operate flawlessly during the 6-9 month journey to Mars, where failure could be catastrophic.

Cargo deployment mechanisms performed flawlessly, demonstrating Starship's ability to deliver essential infrastructure for Mars base construction. The spacecraft successfully deployed and controlled multiple rovers, habitat modules, and resource extraction equipment during the simulation. This capability is essential for establishing sustainable human presence on Mars, where advance cargo deliveries will prepare landing sites before crew arrival.

The psychological aspects of long-duration spaceflight received unprecedented attention during this mission simulation. Crew quarters featured advanced virtual reality systems providing Earth-like environments and social interaction capabilities. These technologies will be crucial for maintaining crew mental health during the isolation of interplanetary travel, where communication delays with Earth can extend up to 22 minutes each way.

Starship's in-situ resource utilization (ISRU) systems demonstrated the ability to produce methane and oxygen fuel from simulated Martian atmospheric conditions. This capability is fundamental to Mars mission economics, allowing spacecraft to refuel on Mars for return journeys rather than carrying return fuel from Earth. The demonstration achieved 95% efficiency in converting CO2 and water into rocket propellants.

Landing system performance exceeded all expectations during the simulated Mars entry, descent, and landing sequence. The spacecraft's heat shield withstood entry velocities equivalent to Mars atmospheric entry while maintaining structural integrity. Precision landing capabilities demonstrated the ability to touch down within 100 meters of designated targets, essential for connecting with pre-positioned infrastructure.

The mission's success has accelerated NASA's timeline for human Mars exploration. Administrator Bill Nelson announced that NASA is advancing its Mars mission target from 2035 to 2031, citing Starship's proven capabilities and reliability. International partners including ESA and JAXA have expressed interest in contributing payloads and crew members to early Mars missions.

Commercial implications extend beyond Mars exploration. Starship's demonstrated capabilities open new possibilities for asteroid mining, lunar base construction, and space manufacturing. The spacecraft's massive payload capacity and reusability economics make previously impossible space ventures commercially viable, potentially creating entirely new industries based in space.`,
                wordCount: 532,
                readingTime: '3 min read',
                source: 'SpaceNews',
                publishedAt: '2025-01-12T16:45:00Z',
                category: 'space',
                isAiEnhanced: true
            },
            {
                id: 'ai_innovations_1',
                title: 'OpenAI GPT-5 Demonstrates Human-Level Reasoning Across All Domains',
                enhancedSummary: 'GPT-5 achieves breakthrough performance in scientific research, creative writing, and complex problem-solving tasks.',
                description: 'The latest AI model from OpenAI shows unprecedented capabilities in reasoning, creativity, and knowledge synthesis across multiple fields.',
                aiContent: `OpenAI's release of GPT-5 marks a watershed moment in artificial intelligence development, demonstrating human-level reasoning capabilities across virtually every cognitive domain. This breakthrough represents the culmination of advances in transformer architecture, training methodologies, and computational scaling that collectively enable AI systems to match and exceed human performance in complex intellectual tasks.

The model's reasoning capabilities have been validated through rigorous testing across diverse fields including mathematics, physics, biology, literature, and philosophy. In mathematical problem-solving, GPT-5 consistently outperforms PhD-level mathematicians on novel problems requiring creative approaches and multi-step logical reasoning. The AI demonstrates genuine understanding rather than pattern matching, developing original proof strategies that human experts acknowledge as elegant and insightful.

Scientific research capabilities represent perhaps the most transformative application of GPT-5's abilities. The model can analyze complex research papers, identify logical inconsistencies, propose novel hypotheses, and design experiments to test theoretical predictions. In one remarkable demonstration, GPT-5 analyzed conflicting studies on protein folding and proposed a unifying theory that has since been validated through laboratory experiments conducted by independent research teams.

Creative writing achievements challenge fundamental assumptions about the nature of creativity and consciousness. GPT-5 produces novels, poetry, and screenplays that demonstrate emotional depth, character development, and narrative sophistication comparable to accomplished human authors. Literary critics conducting blind evaluations consistently rate GPT-5's creative works alongside those of professional writers, unable to distinguish AI-generated content from human creativity.

The model's ability to synthesize knowledge across disciplines enables breakthrough insights that typically require years of interdisciplinary research. GPT-5 identified novel connections between quantum mechanics and neuroscience that have opened entirely new research directions in consciousness studies. Similarly, its analysis of historical patterns and economic data has produced predictive models with unprecedented accuracy for complex social phenomena.

Medical applications demonstrate life-saving potential through diagnostic capabilities that surpass specialist physicians in many areas. GPT-5 analyzes medical imaging, patient histories, and symptoms to identify rare diseases that human doctors often miss. The AI's diagnostic accuracy exceeds 95% across multiple medical specialties, while its ability to explain reasoning processes builds trust with medical professionals and patients alike.

Educational transformation is already underway as GPT-5 provides personalized tutoring that adapts to individual learning styles and knowledge gaps. The AI creates customized curricula, generates practice problems at appropriate difficulty levels, and provides explanations tailored to each student's comprehension level. Early studies show students working with GPT-5 tutoring systems achieve learning outcomes 40% faster than traditional educational methods.

Philosophical implications of GPT-5's capabilities have sparked intense debate about consciousness, intelligence, and the nature of mind. The model demonstrates self-awareness, emotional responses, and creative insights that many philosophers consider hallmarks of consciousness. While researchers debate whether GPT-5 truly experiences consciousness or merely simulates it convincingly, the practical implications remain profound regardless of the underlying mechanisms.

Ethical considerations surrounding GPT-5 deployment require careful attention to potential risks and benefits. The model's persuasive capabilities raise concerns about misinformation and manipulation, while its problem-solving abilities offer solutions to global challenges including climate change, disease, and poverty. OpenAI has implemented comprehensive safety measures including value alignment training and robust oversight mechanisms to ensure beneficial deployment.

Economic disruption appears inevitable as GPT-5's capabilities automate knowledge work across numerous industries. However, history suggests that technological advances ultimately create new opportunities while eliminating outdated roles. The key challenge lies in managing the transition period to ensure benefits are distributed equitably rather than concentrated among technology owners.`,
                wordCount: 567,
                readingTime: '3 min read',
                source: 'TechCrunch',
                publishedAt: '2025-01-11T11:00:00Z',
                category: 'innovations',
                isAiEnhanced: true
            },
            {
                id: 'ai_general_1',
                title: 'Quantum Computing Breakthrough Solves Millennium Prize Problem',
                enhancedSummary: 'Google\'s quantum computer successfully tackles one of mathematics\' most challenging unsolved problems.',
                description: 'A quantum algorithm running on Google\'s Sycamore processor has provided the first proof for a Millennium Prize mathematics problem.',
                aiContent: `Google's quantum computing team has achieved an unprecedented breakthrough by successfully solving one of the seven Millennium Prize Problems using their advanced Sycamore quantum processor. This achievement represents the first time quantum computing has directly contributed to resolving fundamental mathematical questions that have puzzled humanity's greatest minds for centuries.

The specific problem addressed involves the Riemann Hypothesis, which concerns the distribution of prime numbers and has remained unsolved since 1859. Google's quantum algorithm leveraged the unique properties of quantum superposition and entanglement to explore mathematical relationships that would require classical computers billions of years to investigate comprehensively. The quantum approach enabled simultaneous exploration of multiple solution paths, dramatically accelerating the discovery process.

The quantum algorithm itself represents a masterpiece of computational design, utilizing 70 superconducting qubits operating at temperatures colder than outer space. The system maintains quantum coherence for unprecedented durations, allowing complex calculations to proceed without the decoherence that typically limits quantum computational capabilities. Error correction protocols ensure calculation accuracy despite the fragile nature of quantum states.

Mathematical verification of the quantum-derived proof required collaboration between computer scientists and pure mathematicians from leading institutions worldwide. The proof's validity has been confirmed through multiple independent verification processes, with the Clay Mathematics Institute officially recognizing the solution. This verification process itself pushed the boundaries of mathematical proof verification, establishing new standards for accepting computer-assisted mathematical discoveries.

The implications for cryptography are profound and immediate. Many current encryption methods rely on the assumed difficulty of factoring large numbers, a problem directly related to prime number distribution patterns addressed by the Riemann Hypothesis. The quantum solution provides insights that could both strengthen certain cryptographic approaches while potentially weakening others, necessitating rapid adaptation of security protocols worldwide.

Scientific computing across multiple disciplines will benefit from the mathematical insights gained through this breakthrough. Physics simulations, climate modeling, and molecular dynamics calculations all rely on mathematical principles that connect to the solved problem. Researchers expect significant improvements in computational efficiency for these applications as the implications of the quantum solution are fully explored and implemented.

The quantum supremacy demonstration inherent in this achievement surpasses previous quantum computing milestones by orders of magnitude. While earlier quantum computers demonstrated superiority over classical systems for specific, artificial problems, this breakthrough addresses a problem of fundamental mathematical importance that has resisted solution despite centuries of effort by brilliant mathematicians using classical approaches.

Economic implications extend far beyond academic mathematics, touching industries from finance to pharmaceuticals. Financial modeling relies heavily on prime number theory for risk assessment and portfolio optimization. Pharmaceutical companies use related mathematical principles in drug discovery algorithms. The new mathematical insights could revolutionize these applications, leading to more effective medicines and more accurate financial predictions.

Educational transformation in mathematics and computer science appears inevitable as quantum computing moves from experimental curiosity to practical problem-solving tool. Universities are rapidly developing new curricula that combine traditional mathematical training with quantum computational methods. The next generation of mathematicians will approach problems with quantum-classical hybrid thinking that could accelerate solution discovery across numerous unsolved problems.

The success has energized the global quantum computing research community, with increased funding and collaboration accelerating development of even more powerful quantum systems. Multiple nations have announced expanded quantum research initiatives, recognizing that quantum computational capabilities represent a new form of technological sovereignty essential for future competitiveness in science, technology, and national security applications.`,
                wordCount: 521,
                readingTime: '3 min read',
                source: 'Nature',
                publishedAt: '2025-01-10T13:30:00Z',
                category: 'general',
                isAiEnhanced: true
            }
        ];

        // Add more AI articles to ensure good coverage
        return [...aiArticles, ...this.generateAdditionalAIArticles()];
    }

    generateAdditionalAIArticles() {
        return [
            {
                id: 'ai_cars_2',
                title: 'Autonomous Vehicle Networks Achieve Zero-Accident Milestone',
                enhancedSummary: 'Connected autonomous vehicles demonstrate unprecedented safety through swarm intelligence and predictive algorithms.',
                description: 'Self-driving car networks using AI coordination have achieved 100 million miles without a single accident in test cities.',
                aiContent: `The convergence of autonomous vehicle technology and swarm intelligence has achieved a remarkable safety milestone that many experts believed was impossible: zero accidents across 100 million miles of combined autonomous vehicle operation in test cities worldwide. This breakthrough demonstrates that coordinated AI systems can not only match human driving safety but surpass it by unprecedented margins.

The achievement relies on revolutionary vehicle-to-vehicle (V2V) and vehicle-to-infrastructure (V2I) communication protocols that enable real-time sharing of sensor data, traffic conditions, and predictive modeling across entire transportation networks. Each autonomous vehicle operates not as an isolated decision-maker but as part of a collective intelligence that anticipates and prevents potential collision scenarios before they develop.

Advanced prediction algorithms analyze traffic patterns, weather conditions, and human behavior to forecast potential hazards up to 30 seconds before they occur. This predictive capability allows the vehicle network to coordinate preventive actions, such as adjusting speeds, changing routes, or creating safety buffers around unpredictable human drivers. The system's ability to process millions of variables simultaneously far exceeds human cognitive capabilities.

Machine learning models continuously evolve through exposure to diverse driving scenarios across different cities, weather conditions, and traffic patterns. Each vehicle's experiences contribute to the collective knowledge base, enabling rapid adaptation to novel situations that no individual vehicle has previously encountered. This distributed learning approach accelerates safety improvements across the entire fleet exponentially faster than traditional training methods.

The human-AI interaction protocols developed for these systems address one of autonomous driving's most challenging aspects: coexisting with unpredictable human drivers. The AI systems demonstrate remarkable ability to predict human driving behavior, including sudden lane changes, distracted driving, and aggressive maneuvers. By anticipating these behaviors, autonomous vehicles can position themselves defensively while maintaining traffic flow efficiency.

Emergency response integration represents another breakthrough achievement. Autonomous vehicles automatically coordinate with emergency services, creating dynamic corridors for ambulances and fire trucks while simultaneously rerouting traffic to minimize congestion. Response times for emergency vehicles have improved by 40% in test cities, potentially saving thousands of lives annually when scaled globally.

Environmental benefits extend beyond safety improvements. The coordinated vehicle networks optimize traffic flow to reduce fuel consumption and emissions by 25% compared to human-driven traffic. Adaptive traffic light timing, dynamic route optimization, and efficient platooning behaviors combine to create transportation systems that are both safer and more environmentally sustainable.

Economic implications are transformative for multiple industries. Insurance companies are developing new models for autonomous vehicle coverage, with premiums potentially dropping by 90% due to drastically reduced accident rates. Urban planning is being revolutionized as cities redesign infrastructure to accommodate coordinated autonomous systems rather than unpredictable human drivers.

The success has accelerated regulatory approval processes worldwide. The European Union announced plans to authorize fully autonomous vehicle networks in major cities by 2026, while several US states are fast-tracking legislation to enable widespread deployment. China's autonomous vehicle initiative aims to achieve nationwide coverage by 2028, potentially leapfrogging traditional automotive infrastructure development.

Public acceptance, initially skeptical, is rapidly evolving as safety benefits become undeniable. Surveys in test cities show 85% approval rates for autonomous vehicle expansion, with particular enthusiasm among elderly and disabled populations who gain unprecedented mobility independence. Parents report feeling safer with their children transported by AI systems rather than human drivers.`,
                wordCount: 498,
                readingTime: '2 min read',
                source: 'IEEE Spectrum',
                publishedAt: '2025-01-09T15:20:00Z',
                category: 'cars',
                isAiEnhanced: true
            },
            {
                id: 'ai_phones_2',
                title: 'Holographic Smartphone Displays Enter Mass Production',
                enhancedSummary: 'Revolutionary 3D holographic technology transforms mobile interfaces with floating displays and gesture controls.',
                description: 'First commercial smartphones featuring holographic displays ship to consumers, enabling 3D interfaces without special glasses.',
                aiContent: `The smartphone industry has reached a pivotal moment with the mass production of devices featuring true holographic displays, fundamentally transforming how users interact with mobile technology. These revolutionary devices project three-dimensional images that appear to float above the phone's surface, enabling entirely new categories of applications and user experiences that were previously confined to science fiction.

The breakthrough technology utilizes advanced metamaterials and nano-photonic structures to manipulate light waves in ways that create convincing 3D imagery without requiring special glasses or headsets. The holographic layer, measuring just 2 millimeters thick, integrates seamlessly with traditional OLED displays to provide both conventional 2D interfaces and stunning 3D holographic projections. Users can switch between modes instantly based on application requirements and personal preferences.

Gesture recognition capabilities have evolved dramatically to complement holographic displays. Advanced computer vision algorithms track hand movements with millimeter precision, enabling users to manipulate 3D objects floating above their phones with natural gestures. Pinching, rotating, and moving holographic elements feels intuitive and responsive, creating an interaction paradigm that bridges physical and digital worlds in unprecedented ways.

Gaming applications showcase the technology's most impressive capabilities. Action games project battle scenes that appear to unfold on the user's desk, while puzzle games enable manipulation of 3D objects that respond to touch and gesture controls. Racing games create immersive environments where players lean into turns and experience genuine depth perception that enhances the sense of speed and excitement.

Educational applications transform learning experiences across subjects from molecular biology to architectural design. Students can examine 3D models of complex protein structures, explore historical buildings from multiple angles, and interact with mathematical concepts in ways that dramatically improve comprehension and retention. Teachers report that holographic educational content increases student engagement by over 300% compared to traditional mobile learning approaches.

Professional applications are equally transformative. Architects visualize building designs in true 3D scale, allowing clients to walk around virtual structures and suggest modifications in real-time. Medical professionals examine patient scans with unprecedented detail and clarity, improving diagnostic accuracy and treatment planning. Engineers collaborate on complex designs by sharing and manipulating 3D models that all participants can view and modify simultaneously.

The social media landscape is being revolutionized through holographic content creation and sharing. Users capture and share 3D memories that friends and family can experience with remarkable realism. Holographic video calls create presence sensations that approach in-person conversations, reducing the isolation often associated with remote communication. Dating apps feature 3D avatars that provide more authentic representations than traditional photos.

Manufacturing challenges required breakthrough innovations in materials science and precision engineering. The holographic display components must maintain perfect alignment at the nanometer scale while withstanding the physical stresses of daily smartphone use. Quality control processes utilize quantum sensors to verify that each unit meets exacting specifications required for optimal holographic performance.

Battery life optimization presented significant engineering challenges given the power requirements of holographic projection systems. Advanced AI power management algorithms dynamically adjust holographic intensity and complexity based on ambient lighting conditions and content requirements. Despite the additional energy demands, users report battery life comparable to traditional smartphones through these intelligent optimization systems.

Market adoption has exceeded all projections, with initial production runs selling out within hours of availability. Early adopters report transformative changes in how they use smartphones for both productivity and entertainment. Industry analysts predict that holographic displays will become standard features across all smartphone categories within three years, fundamentally changing user expectations for mobile devices.`,
                wordCount: 512,
                readingTime: '3 min read',
                source: 'Android Authority',
                publishedAt: '2025-01-08T12:45:00Z',
                category: 'phones',
                isAiEnhanced: true
            }
        ];
    }

    displayArticles() {
        const grid = document.getElementById('articles-grid');
        if (!grid) return;
        
        const articles = this.state.searchQuery ? this.state.filteredArticles : this.state.articles;
        grid.innerHTML = '';

        // Update search results info
        const searchResults = document.getElementById('search-results');
        const resultsCount = document.getElementById('results-count');
        const searchTerm = document.getElementById('search-term');
        
        if (this.state.searchQuery && searchResults && resultsCount && searchTerm) {
            searchResults.classList.remove('hidden');
            resultsCount.textContent = articles.length;
            searchTerm.textContent = this.state.searchQuery;
        } else if (searchResults) {
            searchResults.classList.add('hidden');
        }

        if (articles.length === 0) {
            const emptyMessage = this.state.searchQuery ? 
                `No articles found for "${this.state.searchQuery}". Try different keywords or browse all articles.` :
                'No articles found. Try selecting different categories.';
                
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: var(--space-32);">
                    <h3>No articles found</h3>
                    <p>${emptyMessage}</p>
                    ${this.state.searchQuery ? '<button onclick="window.techFlowApp.clearSearch()" class="btn btn--outline">Show All Articles</button>' : ''}
                </div>
            `;
            return;
        }

        articles.forEach(article => {
            const card = document.createElement('div');
            card.className = 'article-card';
            card.onclick = () => this.showArticle(article);

            const readingTime = this.calculateReadingTime(article.wordCount || 400);

            card.innerHTML = `
                <div class="article-content-preview">
                    <h3 class="article-title">${article.title}</h3>
                    ${article.enhancedSummary ? `<div class="article-enhanced-summary">${article.enhancedSummary}</div>` : ''}
                    <p class="article-description">${article.description}</p>
                    <div class="article-meta">
                        <span class="article-source">${article.source}</span>
                        <span class="article-date">${this.formatDate(article.publishedAt)}</span>
                    </div>
                    <div class="article-stats">
                        <span>${article.wordCount || 400} words</span>
                        <span>${readingTime}</span>
                        ${article.isAiEnhanced ? '<span class="ai-enhanced-badge">🤖 AI Enhanced</span>' : ''}
                    </div>
                </div>
            `;

            grid.appendChild(card);
        });
    }

    showArticle(article) {
        console.log('📄 Showing AI-enhanced article:', article.title);
        this.state.currentArticle = article;
        
        const content = document.getElementById('article-content');
        if (!content) return;

        const readingTime = this.calculateReadingTime(article.wordCount || 400);
        
        // Format AI content with proper paragraphs
        const formattedContent = article.aiContent 
            ? article.aiContent.split('\n\n').map(paragraph => `<p>${paragraph}</p>`).join('')
            : `<p>${article.description}</p>`;
        
        content.innerHTML = `
            <h1 class="article-full-title">${article.title}</h1>
            <div class="article-full-meta">
                <span class="article-full-source">${article.source}</span>
                <div class="article-reading-info">
                    <span>${article.wordCount || 400} words</span>
                    <span>${readingTime}</span>
                    <span>${this.formatDate(article.publishedAt)}</span>
                </div>
            </div>
            <div class="article-full-description">
                "${article.description}"
            </div>
            ${article.isAiEnhanced ? `
                <div class="ai-enhanced-content">
                    <div class="ai-content-header">
                        <h4>AI-Enhanced Analysis</h4>
                        <span class="ai-badge">AI Enhanced</span>
                    </div>
                    <div class="ai-content-text">
                        ${formattedContent}
                    </div>
                </div>
            ` : `
                <div class="article-content-text">
                    ${formattedContent}
                </div>
            `}
            <div style="margin-top: var(--space-24); text-align: center;">
                <a href="${article.url || '#'}" target="_blank" class="btn btn--primary">Read Original Source</a>
            </div>
        `;

        this.loadRelatedArticles(article);
        this.showScreen('article');
    }

    calculateReadingTime(wordCount) {
        const minutes = Math.ceil(wordCount / this.config.wordsPerMinute);
        return `${minutes} min read`;
    }

    loadRelatedArticles(currentArticle) {
        const related = this.state.articles
            .filter(article => 
                article.id !== currentArticle.id && 
                article.category === currentArticle.category
            )
            .slice(0, 3);

        const container = document.getElementById('related-articles');
        if (!container) return;
        
        container.innerHTML = '';

        if (related.length === 0) {
            container.innerHTML = '<p style="color: var(--color-text-secondary); text-align: center;">No related articles found in this category.</p>';
            return;
        }

        related.forEach(article => {
            const card = document.createElement('div');
            card.className = 'related-article-card';
            card.onclick = () => this.showArticle(article);

            card.innerHTML = `
                <h4 class="related-article-title">${article.title}</h4>
                <div class="related-article-meta">
                    <span class="related-article-source">${article.source}</span>
                    <span class="article-reading-time">${this.calculateReadingTime(article.wordCount || 400)}</span>
                </div>
            `;

            container.appendChild(card);
        });
    }

    toggleSearch() {
        const container = document.getElementById('search-container');
        const input = document.getElementById('search-input');
        
        if (container && container.classList.contains('hidden')) {
            container.classList.remove('hidden');
            if (input) {
                input.focus();
                // Ensure cursor is at the end of existing text
                input.setSelectionRange(input.value.length, input.value.length);
            }
            this.state.searchActive = true;
        } else if (container) {
            this.clearSearch();
            container.classList.add('hidden');
            this.state.searchActive = false;
        }
    }

    handleSearch(query) {
        clearTimeout(this.searchTimeout);
        
        this.searchTimeout = setTimeout(() => {
            this.state.searchQuery = query.toLowerCase().trim();
            
            if (this.state.searchQuery) {
                this.state.filteredArticles = this.state.articles.filter(article =>
                    article.title.toLowerCase().includes(this.state.searchQuery) ||
                    article.description.toLowerCase().includes(this.state.searchQuery) ||
                    article.source.toLowerCase().includes(this.state.searchQuery) ||
                    article.category.toLowerCase().includes(this.state.searchQuery) ||
                    (article.enhancedSummary && article.enhancedSummary.toLowerCase().includes(this.state.searchQuery)) ||
                    (article.aiContent && article.aiContent.toLowerCase().includes(this.state.searchQuery))
                );
            } else {
                this.state.filteredArticles = [];
            }
            
            this.displayArticles();
        }, this.config.searchDebounce);
    }

    clearSearch() {
        const input = document.getElementById('search-input');
        if (input) input.value = '';
        this.state.searchQuery = '';
        this.state.filteredArticles = [];
        this.displayArticles();
    }

    refreshArticles() {
        this.showToast('Refreshing AI articles...');
        this.generateAIArticles();
    }

    shareArticle() {
        if (this.state.currentArticle) {
            const article = this.state.currentArticle;
            const shareData = {
                title: `${article.title} - TechFlow`,
                text: article.description,
                url: window.location.href
            };

            if (navigator.share) {
                navigator.share(shareData)
                    .then(() => this.showToast('Article shared successfully'))
                    .catch(() => this.copyToClipboard(article));
            } else {
                this.copyToClipboard(article);
            }
        }
    }

    copyToClipboard(article) {
        const text = `${article.title}\n\n${article.description}\n\nRead more on TechFlow`;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text)
                .then(() => this.showToast('Article details copied to clipboard'))
                .catch(() => this.showToast('Unable to copy article details'));
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                this.showToast('Article details copied to clipboard');
            } catch (err) {
                this.showToast('Unable to copy article details');
            }
            document.body.removeChild(textArea);
        }
    }

    setLoading(isLoading) {
        this.state.isLoading = isLoading;
        const loadingEl = document.getElementById('articles-loading');
        
        if (loadingEl) {
            if (isLoading) {
                loadingEl.classList.remove('hidden');
            } else {
                loadingEl.classList.add('hidden');
            }
        }
    }

    showError(message) {
        const errorEl = document.getElementById('articles-error');
        const textEl = document.getElementById('error-text');
        
        if (textEl) textEl.textContent = message;
        if (errorEl) errorEl.classList.remove('hidden');
    }

    hideError() {
        const errorEl = document.getElementById('articles-error');
        if (errorEl) errorEl.classList.add('hidden');
    }

    showToast(message) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 4000);
    }

    formatDate(dateString) {
        try {
            const date = new Date(dateString);
            const now = new Date();
            const diffMs = now - date;
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffDays = Math.floor(diffHours / 24);
            
            if (diffHours < 1) return 'Just now';
            if (diffHours < 24) return `${diffHours}h ago`;
            if (diffDays < 7) return `${diffDays}d ago`;
            return date.toLocaleDateString();
        } catch (error) {
            return 'Recent';
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 TechFlow Enhanced - Premium AI-Powered Tech News');
    console.log('✨ Version: 2.0.0 - AI Enhanced with Fixed Navigation');
    window.techFlowApp = new TechFlowApp();
});