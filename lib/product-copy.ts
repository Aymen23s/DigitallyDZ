export type Language='fr'|'ar'|'en'
export const languages:Language[]=['fr','ar','en']
export const langIndex=(language:Language)=>languages.indexOf(language)
export function localized(values:string[]|undefined,language:Language){return values?.[langIndex(language)]?.trim()?values[langIndex(language)]:values?.[0]||''}
export type ProductCopy={fr:string,ar:string,en:string,features:Record<Language,string[]>}
export const productCopy:Record<string,ProductCopy>={
 netflix:{
  fr:'Vos soirées cinéma commencent ici : films, séries, animés et documentaires à découvrir à votre rythme.',
  ar:'عيش أجواء السينما مع أفلام ومسلسلات وأنمي ووثائقيات تناسب مختلف الأذواق.',
  en:'Make it a movie night with films, series, anime and documentaries to explore at your own pace.',
  features:{fr:['Films et séries Netflix Originals','Qualité HD ou Ultra HD selon la formule','Téléchargement sur appareils compatibles, selon la formule'],ar:['أفلام ومسلسلات Netflix Originals','جودة HD أو 4K حسب العرض','تحميل المحتوى على الأجهزة المتوافقة حسب العرض'],en:['Netflix Originals and a wide film and series catalogue','HD or Ultra HD depending on your plan','Offline downloads on supported devices and plans']}
 },
 shahid:{
  fr:'Le meilleur du divertissement arabe : séries exclusives, films et productions originales Shahid.',
  ar:'استمتع بالمسلسلات العربية والأفلام وأعمال شاهد الأصلية في مكان واحد.',
  en:'Discover Arabic entertainment, exclusive series, movies and Shahid Originals.',
  features:{fr:['Productions originales et séries arabes','Films et émissions de divertissement','Sport et chaînes en direct selon la formule'],ar:['مسلسلات عربية وإنتاجات شاهد الأصلية','أفلام وبرامج ترفيهية','رياضة وقنوات مباشرة حسب العرض'],en:['Arabic series and Shahid Originals','Movies and entertainment shows','Sports and live channels where included in the plan']}
 },
 prime:{
  fr:'Retrouvez un univers de films, de séries et de productions Amazon Originals.',
  ar:'اكتشف عالمًا من الأفلام والمسلسلات والإنتاجات الأصلية من أمازون.',
  en:'Discover movies, series and Amazon Originals in one place.',
  features:{fr:['Séries et films Amazon Originals','Qualité variable selon le titre et l’appareil','Téléchargements sur les titres compatibles'],ar:['أفلام ومسلسلات Amazon Originals','جودة حسب المحتوى والجهاز','تحميل العناوين المتاحة للمشاهدة دون اتصال'],en:['Amazon Originals films and series','Viewing quality varies by title and device','Downloads on eligible titles']}
 },
 chatgpt:{
  fr:'Gagnez du temps pour écrire, étudier, coder et créer avec une IA avancée.',
  ar:'وفّر وقتك وطوّر أفكارك بذكاء اصطناعي يساعدك في الدراسة والعمل والبرمجة والإبداع.',
  en:'Save time writing, learning, coding and creating with advanced AI.',
  features:{fr:['Rédaction, recherche et aide au code','Analyse de documents et d’images selon la formule','Outils avancés et limites variables selon le forfait'],ar:['المساعدة في الكتابة والبحث والبرمجة','تحليل الملفات والصور حسب الخطة','أدوات متقدمة وحدود استخدام حسب الاشتراك'],en:['Writing, research and coding assistance','Document and image analysis where included','Advanced tools and usage limits vary by plan']}
 },
 gemini:{
  fr:'Explorez vos idées, analysez vos documents et travaillez plus efficacement avec l’IA de Google.',
  ar:'حلّل مستنداتك وطوّر أفكارك وأنجز مهامك بكفاءة أكبر مع ذكاء جوجل الاصطناعي.',
  en:'Explore ideas, analyse documents and work more efficiently with Google AI.',
  features:{fr:['Assistance IA pour études et projets','Aide à la rédaction et à l’analyse de fichiers','Modèles et espace de stockage selon la formule Google AI'],ar:['مساعد ذكي للدراسة والمشاريع','مساعدة في الكتابة وتحليل الملفات','النماذج ومساحة التخزين حسب خطة Google AI'],en:['AI assistance for study and projects','Writing help and file analysis','Model access and storage vary by Google AI plan']}
 },
 canva:{
  fr:'Créez des visuels professionnels avec des modèles créatifs et des outils de mise en page et de retouche.',
  ar:'صمّم محتوى احترافيًا بسهولة مع قوالب وأدوات تصميم وتعديل متقدمة.',
  en:'Create professional visuals with creative templates, layout and editing tools.',
  features:{fr:['Modèles pour réseaux sociaux et présentations','Bibliothèque de photos et éléments graphiques','Outils Pro selon l’abonnement, dont la suppression d’arrière-plan'],ar:['قوالب للسوشيال ميديا والعروض التقديمية','مكتبة صور وعناصر تصميم','أدوات Pro حسب الاشتراك ومنها إزالة الخلفية'],en:['Social media and presentation templates','A library of photos and design elements','Pro features where included, including background removal']}
 },
 capcut:{
  fr:'Transformez vos idées en vidéos percutantes grâce aux modèles, effets et outils de montage de CapCut.',
  ar:'حوّل أفكارك إلى فيديوهات جذابة مع قوالب ومؤثرات وأدوات مونتاج CapCut.',
  en:'Turn your ideas into compelling videos with CapCut templates, effects and editing tools.',
  features:{fr:['Montage, transitions et sous-titres','Effets et modèles premium selon la formule','Options d’export et outils IA selon l’abonnement'],ar:['مونتاج وانتقالات وترجمة تلقائية','مؤثرات وقوالب مميزة حسب العرض','خيارات تصدير وأدوات ذكاء اصطناعي حسب الاشتراك'],en:['Editing, transitions and captions','Premium effects and templates depending on the plan','Export options and AI tools vary by subscription']}
 },
 snapchat:{
  fr:'Personnalisez votre Snapchat avec des fonctionnalités exclusives pour rendre chaque Snap unique.',
  ar:'خصّص تجربتك على سناب شات واستمتع بميزات حصرية تجعل كل سناب مميزًا.',
  en:'Make Snapchat your own with exclusive features and fresh ways to personalise your experience.',
  features:{fr:['Icônes et thèmes personnalisés','Fonctionnalités réservées aux abonnés Snapchat+','Badge facultatif et nouvelles options selon disponibilité'],ar:['أيقونات وثيمات مخصصة','ميزات خاصة بمشتركي Snapchat+','شارة اختيارية وخيارات جديدة حسب التوفر'],en:['Custom icons and themes','Snapchat+ subscriber features','Optional badge and new features where available']}
 },
 instagram:{
  fr:'Donnez plus de personnalité à vos stories et messages grâce à des options créatives supplémentaires.',
  ar:'أضف لمستك الخاصة إلى الستوري والرسائل مع مزايا إبداعية وخيارات تخصيص إضافية.',
  en:'Give your stories and messages more personality with additional creative options.',
  features:{fr:['Options de personnalisation des stories','Nouvelles fonctionnalités pour les messages','Disponibilité à confirmer sur votre compte'],ar:['خيارات تخصيص الستوري','ميزات جديدة للرسائل','التوفر حسب أهلية حسابك'],en:['Story customisation options','New messaging features','Availability depends on your account']}
 },
 facebook:{
  fr:'Redécouvrez Facebook avec des icônes, des réactions et des options de personnalisation supplémentaires.',
  ar:'اكتشف تجربة فيسبوك أكثر تخصيصًا مع أيقونات وتفاعلات وطرق جديدة للتعبير.',
  en:'Make Facebook more personal with extra icons, reactions and expression tools.',
  features:{fr:['Icônes et options de personnalisation','Réactions et fonctionnalités supplémentaires','Disponibilité à confirmer sur votre compte'],ar:['أيقونات وخيارات تخصيص','تفاعلات ومزايا إضافية','التوفر حسب أهلية حسابك'],en:['Additional icons and customisation','Enhanced reactions and features','Availability depends on your account']}
 },
 telegram:{
  fr:'Profitez d’une messagerie plus complète avec des fichiers plus volumineux, des stickers exclusifs et des téléchargements accélérés.',
  ar:'استمتع بتنزيل أسرع وإرسال ملفات أكبر وملصقات حصرية مع Telegram Premium.',
  en:'Enjoy a more capable messaging experience with larger files, exclusive stickers and faster downloads.',
  features:{fr:['Envoi de fichiers jusqu’à 4 Go','Autocollants et réactions exclusifs','Limites étendues et outils d’organisation'],ar:['إرسال ملفات تصل إلى 4 جيغابايت','ملصقات وتفاعلات حصرية','حدود موسّعة وأدوات لتنظيم المحادثات'],en:['Upload files up to 4 GB','Exclusive stickers and reactions','Expanded limits and chat management']}
 }
}
export function englishDuration(label:string){
 return label.replace(/(\d+)\s*jours?/gi,(_,n)=>n+' day'+(n==='1'?'':'s')).replace(/(\d+)\s*mois/gi,(_,n)=>n+' month'+(n==='1'?'':'s')).replace(/(\d+)\s*ans?/gi,(_,n)=>n+' year'+(n==='1'?'':'s')).replace(/à vie/gi,'Lifetime')
}
