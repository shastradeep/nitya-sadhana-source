// Builds www/stotra/29.json — the Navagraha stotra of Vyāsa (text checked against sanskritdocuments.org, typed here), three scripts.
const fs=require('fs');const T=require('/home/claude/sadhana/www/js/translit.js');
const V=[
'जपाकुसुमसङ्काशं काश्यपेयं महाद्युतिम् ।\nतमोऽरिं सर्वपापघ्नं प्रणतोऽस्मि दिवाकरम् ॥ १ ॥',
'दधिशङ्खतुषाराभं क्षीरोदार्णवसम्भवम् ।\nनमामि शशिनं सोमं शम्भोर्मुकुटभूषणम् ॥ २ ॥',
'धरणीगर्भसम्भूतं विद्युत्कान्तिसमप्रभम् ।\nकुमारं शक्तिहस्तं च तं मङ्गलं प्रणमाम्यहम् ॥ ३ ॥',
'प्रियङ्गुकलिकाश्यामं रूपेणाप्रतिमं बुधम् ।\nसौम्यं सौम्यगुणोपेतं तं बुधं प्रणमाम्यहम् ॥ ४ ॥',
'देवानां च ऋषीणां च गुरुं काञ्चनसन्निभम् ।\nबुद्धिभूतं त्रिलोकेशं तं नमामि बृहस्पतिम् ॥ ५ ॥',
'हिमकुन्दमृणालाभं दैत्यानां परमं गुरुम् ।\nसर्वशास्त्रप्रवक्तारं भार्गवं प्रणमाम्यहम् ॥ ६ ॥',
'नीलाञ्जनसमाभासं रविपुत्रं यमाग्रजम् ।\nछायामार्तण्डसम्भूतं तं नमामि शनैश्चरम् ॥ ७ ॥',
'अर्धकायं महावीर्यं चन्द्रादित्यविमर्दनम् ।\nसिंहिकागर्भसम्भूतं तं राहुं प्रणमाम्यहम् ॥ ८ ॥',
'पलाशपुष्पसङ्काशं तारकाग्रहमस्तकम् ।\nरौद्रं रौद्रात्मकं घोरं तं केतुं प्रणमाम्यहम् ॥ ९ ॥'];
const F=['इति व्यासमुखोद्गीतं यः पठेत्सुसमाहितः ।\nदिवा वा यदि वा रात्रौ विघ्नशान्तिर्भविष्यति ॥ १० ॥',
'नरनारीनृपाणां च भवेद्दुःस्वप्ननाशनम् ।\nऐश्वर्यमतुलं तेषामारोग्यं पुष्टिवर्धनम् ॥ ११ ॥',
'ग्रहनक्षत्रजाः पीडास्तस्कराग्निसमुद्भवाः ।\nताः सर्वाः प्रशमं यान्ति व्यासो ब्रूते न संशयः ॥ १२ ॥',
'॥ इति श्रीव्यासविरचितं नवग्रहस्तोत्रं सम्पूर्णम् ॥'];
const tri=d=>[d,T.render(d,'bn'),T.toIAST(d)];
const tt=tri('श्रीनवग्रहस्तोत्रम्'), title={deva:tt[0],bn:tt[1],iast:tt[2]};
const doc={n:29,title,sections:[{h:tri('स्तोत्रम्'),v:V.map(tri)},{h:tri('फलश्रुतिः'),v:F.map(tri)}],src:'sanskritdocuments.org navanew (ব্যাস); অ্যাপের নিজস্ব টাইপ'};
fs.writeFileSync('/home/claude/sadhana/www/stotra/29.json',JSON.stringify(doc));
const idx=JSON.parse(fs.readFileSync('/home/claude/sadhana/www/stotra/index.json'));
if(!idx.find(x=>x.n===29)) idx.unshift({n:29,title,kind:'navagraha',verses:12});
fs.writeFileSync('/home/claude/sadhana/www/stotra/index.json',JSON.stringify(idx));
console.log(doc.sections[0].v[0][1], '|', doc.sections[0].v[0][2]);
