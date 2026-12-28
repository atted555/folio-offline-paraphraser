#import <Cocoa/Cocoa.h>
#import <Carbon/Carbon.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>
#import <JavaScriptCore/JavaScriptCore.h>

static const NSUInteger MaxDraft = 30000;
static NSString * const Example = @"In today’s fast-paced world, it is important to note that we do not need to utilize every new tool.\n\nIn order to save time, I made the decision to keep the one I already know.";

@interface Surface : NSView @end
@implementation Surface
- (BOOL)isFlipped {return YES;}
@end

@interface Sheet : NSObject <NSApplicationDelegate,NSTextViewDelegate,NSPopoverDelegate>
@property(strong) NSStatusItem *item;
@property(strong) NSPopover *popover;
@property(strong) JSContext *engine;
@property(strong) NSTextView *source, *result, *voice;
@property(strong) NSView *mainPage,*voicePage;
@property(strong) NSTextField *count,*status,*notice,*voiceNote;
@property(strong) NSButton *sendToClipboard,*review,*sample,*voiceButton;
@property(strong) NSSegmentedControl *mode;
@property(copy) NSArray *changes;
@property(copy) NSString *voiceText,*hint;
@property(strong) NSMutableIndexSet *blocked;
@property BOOL custom,capped;
@property(strong) NSView *checkPage;
@property(strong) NSTextView *preview;
@property(strong) NSTextField *stats,*pace,*finding,*advice;
@property(strong) NSButton *checkButton,*prevHit,*nextHit,*goHit;
@property(strong) NSSegmentedControl *checkTabs;
@property(copy) NSArray *hits;
@property NSUInteger hit;
@property NSInteger goal,appliedMode;
@property(strong) NSView *tools;
@property(strong) NSTextField *goalField,*goalMessage,*shortcutLabel;
@property(strong) NSTextView *summary;
@property(strong) NSButton *saveTextButton;
@property(strong) NSSegmentedControl *theme;
@property EventHotKeyRef hotKey;
@end

@implementation Sheet
- (BOOL)loadEngine {
    self.engine=[JSContext new];
    NSString *path=[[NSBundle mainBundle] pathForResource:@"wording" ofType:@"js"];
    NSString *source=[NSString stringWithContentsOfFile:path encoding:NSUTF8StringEncoding error:nil];
    if(!source)return NO;
    [self.engine evaluateScript:source];
    return !self.engine.exception && ![self.engine[@"folioEdit"] isUndefined];
}
- (NSDictionary *)analyse:(NSString *)text mode:(NSInteger)mode sample:(NSString *)sample {
    if(text.length>MaxDraft||sample.length>4000)return nil;
    self.engine.exception=nil;
    JSValue *out=[self.engine[@"folioEdit"] callWithArguments:@[text,@(mode),sample?:@"",@(self.goal)]];
    if(self.engine.exception||!out.isObject)return nil;
    NSDictionary *result=[out toDictionary];
    if(![result[@"changes"] isKindOfClass:[NSArray class]])return nil;
    NSUInteger at=0;
    for(NSDictionary *d in result[@"changes"]){
        NSUInteger a=[d[@"start"] unsignedIntegerValue],b=[d[@"end"] unsignedIntegerValue];
        if(a<at||b<=a||b>text.length||![[text substringWithRange:NSMakeRange(a,b-a)] isEqual:d[@"before"]])return nil;
        at=b;
    }
    return result;
}
- (NSTextField *)label:(NSString *)text frame:(NSRect)rect size:(CGFloat)size weight:(CGFloat)weight parent:(NSView *)view {
    NSTextField *f=[NSTextField labelWithString:text];
    f.frame=rect; f.font=[NSFont systemFontOfSize:size weight:weight];
    f.lineBreakMode=NSLineBreakByTruncatingTail;
    [view addSubview:f]; return f;
}
- (NSButton *)button:(NSString *)title frame:(NSRect)rect action:(SEL)sel parent:(NSView *)view {
    NSButton *b=[NSButton buttonWithTitle:title target:self action:sel];
    b.frame=rect;b.bezelStyle=NSBezelStyleRounded;
    b.font=[NSFont systemFontOfSize:13 weight:NSFontWeightMedium];
    [view addSubview:b];return b;
}
- (NSButton *)link:(NSString *)title frame:(NSRect)rect action:(SEL)sel parent:(NSView *)view {
    NSButton *b=[self button:title frame:rect action:sel parent:view];
    b.bordered=NO;b.contentTintColor=NSColor.controlAccentColor;b.font=[NSFont systemFontOfSize:12 weight:NSFontWeightMedium];
    return b;
}
- (NSTextView *)editor:(NSString *)label frame:(NSRect)rect parent:(NSView *)view {
    NSScrollView *scroll=[[NSScrollView alloc]initWithFrame:rect];
    scroll.hasVerticalScroller=YES;scroll.autohidesScrollers=YES;
    scroll.drawsBackground=YES;scroll.backgroundColor=NSColor.textBackgroundColor;
    scroll.wantsLayer=YES;scroll.layer.cornerRadius=10;scroll.layer.masksToBounds=YES;
    NSTextView *t=[[NSTextView alloc] initWithFrame:NSMakeRect(0,0,rect.size.width,rect.size.height)];
    t.richText=NO;t.importsGraphics=NO;t.usesFontPanel=NO;t.usesRuler=NO;
    t.verticallyResizable=YES;t.horizontallyResizable=NO;t.autoresizingMask=NSViewWidthSizable;
    t.minSize=NSMakeSize(0,rect.size.height);t.maxSize=NSMakeSize(CGFLOAT_MAX,CGFLOAT_MAX);
    t.textContainer.containerSize=NSMakeSize(rect.size.width,CGFLOAT_MAX);
    t.textContainer.widthTracksTextView=YES;t.textContainerInset=NSMakeSize(9,10);
    t.font=[NSFont systemFontOfSize:15];t.textColor=NSColor.textColor;t.backgroundColor=NSColor.textBackgroundColor;
    t.allowsUndo=NO;t.automaticSpellingCorrectionEnabled=NO;t.automaticDataDetectionEnabled=NO;
    t.continuousSpellCheckingEnabled=NO;t.grammarCheckingEnabled=NO;
    t.automaticQuoteSubstitutionEnabled=NO;t.automaticDashSubstitutionEnabled=NO;
    t.automaticTextReplacementEnabled=NO;t.automaticLinkDetectionEnabled=NO;
    if(@available(macOS 14.0,*)) t.automaticTextCompletionEnabled=NO;
    if(@available(macOS 15.0,*)) t.writingToolsBehavior=NSWritingToolsBehaviorNone;
    t.delegate=self;[t setAccessibilityLabel:label];scroll.documentView=t;
    [view addSubview:scroll];return t;
}
- (void)build {
    self.voiceText=@"";
    self.popover=[NSPopover new];self.popover.behavior=NSPopoverBehaviorTransient;self.popover.animates=NO;
    self.popover.delegate=self;
    NSViewController *controller=[NSViewController new];
    Surface *root=[[Surface alloc] initWithFrame:NSMakeRect(0,0,420,530)];
    controller.view=root;self.popover.contentViewController=controller;self.popover.contentSize=root.frame.size;
    self.mainPage=[[Surface alloc] initWithFrame:root.bounds];
    self.voicePage=[[Surface alloc] initWithFrame:root.bounds];
    [root addSubview:self.mainPage];[root addSubview:self.voicePage];self.voicePage.hidden=YES;
    NSView *v=self.mainPage;
    NSImageView *logo=[[NSImageView alloc] initWithFrame:NSMakeRect(16,14,23,23)];
    logo.image=[NSImage imageWithSystemSymbolName:@"pencil.line" accessibilityDescription:nil];
    logo.symbolConfiguration=[NSImageSymbolConfiguration configurationWithPointSize:18 weight:NSFontWeightSemibold];
    logo.contentTintColor=NSColor.systemOrangeColor;[v addSubview:logo];
    [self label:@"Folio" frame:NSMakeRect(46,11,62,28) size:20 weight:NSFontWeightBold parent:v];
    NSTextField *offline=[self label:@"Offline" frame:NSMakeRect(103,17,52,18) size:12 weight:NSFontWeightMedium parent:v];
    offline.textColor=NSColor.secondaryLabelColor;offline.toolTip=@"No uploads, AI model, clipboard monitoring or saved draft history.";
    self.checkButton=[self button:@"Check" frame:NSMakeRect(158,10,86,30) action:@selector(showCheck:) parent:v];
    self.checkButton.toolTip=@"Review wording and sentence patterns (⇧⌘K)";
    self.checkButton.keyEquivalent=@"k";self.checkButton.keyEquivalentModifierMask=NSEventModifierFlagShift|NSEventModifierFlagCommand;
    self.voiceButton=[self button:@"My voice" frame:NSMakeRect(244,10,95,30) action:@selector(showVoice:) parent:v];
    [self link:@"Quit" frame:NSMakeRect(350,12,52,26) action:@selector(quit:) parent:v];
    [self label:@"Original" frame:NSMakeRect(19,57,77,19) size:13 weight:NSFontWeightSemibold parent:v];
    self.count=[self label:@"" frame:NSMakeRect(96,58,115,18) size:12 weight:NSFontWeightRegular parent:v];
    self.count.textColor=NSColor.secondaryLabelColor;
    self.sample=[self link:@"Try example" frame:NSMakeRect(214,52,102,26) action:@selector(example:) parent:v];
    NSButton *paste=[self button:@"Paste" frame:NSMakeRect(324,50,82,29) action:@selector(pasteDraft:) parent:v];
    paste.toolTip=@"Replace the original with plain text from the clipboard.";
    self.source=[self editor:@"Original writing" frame:NSMakeRect(18,83,384,123) parent:v];
    self.mode=[NSSegmentedControl segmentedControlWithLabels:@[@"Light",@"Natural",@"Casual"] trackingMode:NSSegmentSwitchTrackingSelectOne target:self action:@selector(modeChanged:)];
    self.mode.frame=NSMakeRect(16,219,388,30);self.mode.segmentDistribution=NSSegmentDistributionFillEqually;
    self.mode.selectedSegment=1;self.mode.toolTip=@"Light trims padding. Natural simplifies openings and wording. Casual also uses contractions.";
    [v addSubview:self.mode];
    [self label:@"Rewrite" frame:NSMakeRect(19,265,76,19) size:13 weight:NSFontWeightSemibold parent:v];
    self.status=[self label:@"" frame:NSMakeRect(91,266,200,18) size:12 weight:NSFontWeightRegular parent:v];
    self.status.textColor=NSColor.secondaryLabelColor;
    self.review=[self link:@"Review edits" frame:NSMakeRect(295,260,112,26) action:@selector(reviewEdits:) parent:v];
    self.result=[self editor:@"Editable rewrite" frame:NSMakeRect(18,291,384,139) parent:v];
    self.notice=[self label:@"" frame:NSMakeRect(19,439,383,32) size:12 weight:NSFontWeightRegular parent:v];
    self.notice.textColor=NSColor.secondaryLabelColor;self.notice.maximumNumberOfLines=2;
    self.notice.lineBreakMode=NSLineBreakByWordWrapping;self.notice.cell.wraps=YES;
    [self link:@"Clear draft" frame:NSMakeRect(12,483,91,28) action:@selector(clearDraft:) parent:v];
    [self link:@"Tools" frame:NSMakeRect(182,483,58,26) action:@selector(showTools:) parent:v];
    [self link:@"Clear all" frame:NSMakeRect(106,483,73,28) action:@selector(clearAll:) parent:v];
    self.sendToClipboard=[self button:@"Copy rewrite" frame:NSMakeRect(245,477,161,38) action:@selector(copyDraft:) parent:v];
    self.sendToClipboard.controlSize=NSControlSizeLarge;self.sendToClipboard.keyEquivalent=@"\r";self.sendToClipboard.keyEquivalentModifierMask=NSEventModifierFlagCommand;
    self.sendToClipboard.bezelColor=NSColor.controlAccentColor;self.sendToClipboard.toolTip=@"Copy the rewrite (⌘ Return)";
    v=self.voicePage;
    [self label:@"My voice" frame:NSMakeRect(18,18,225,29) size:21 weight:NSFontWeightBold parent:v];
    [self link:@"Cancel" frame:NSMakeRect(336,17,70,29) action:@selector(cancelVoice:) parent:v];
    NSTextField *help=[self label:@"Separate samples with blank lines. Folio uses spelling and contractions for edits. Compare your writing style in Tools. Samples stay in memory until you clear them or quit." frame:NSMakeRect(19,58,382,72) size:13 weight:NSFontWeightRegular parent:v];
    help.cell.wraps=YES;help.maximumNumberOfLines=4;help.lineBreakMode=NSLineBreakByWordWrapping;
    self.voice=[self editor:@"Writing sample" frame:NSMakeRect(18,137,384,270) parent:v];
    self.voiceNote=[self label:@"Up to 4,000 characters. Paste with ⌘V." frame:NSMakeRect(19,420,382,38) size:12 weight:NSFontWeightRegular parent:v];
    self.voiceNote.textColor=NSColor.secondaryLabelColor;
    [self link:@"Remove sample" frame:NSMakeRect(13,483,124,28) action:@selector(removeVoice:) parent:v];
    [self button:@"Use sample" frame:NSMakeRect(270,478,136,36) action:@selector(useVoice:) parent:v];
    [self buildCheckPage:root];
    [self buildTools:root];
    [self refresh];
}


- (void)buildTools:(Surface *)root {
    self.tools=[[Surface alloc] initWithFrame:root.bounds];
    [root addSubview:self.tools];self.tools.hidden=YES;
    NSView *v=self.tools;
    [self label:@"Writing tools" frame:NSMakeRect(19,14,235,29) size:21 weight:NSFontWeightBold parent:v];
    [self link:@"Done" frame:NSMakeRect(335,15,70,27) action:@selector(closeTools:) parent:v];
    [self label:@"Word limit" frame:NSMakeRect(19,58,90,23) size:13 weight:NSFontWeightSemibold parent:v];
    self.goalField=[[NSTextField alloc] initWithFrame:NSMakeRect(110,56,106,27)];
    self.goalField.placeholderString=@"None";self.goalField.target=self;self.goalField.action=@selector(applyGoal:);
    [self.goalField setAccessibilityLabel:@"Word limit"];[v addSubview:self.goalField];
    [self button:@"Apply" frame:NSMakeRect(224,52,88,32) action:@selector(applyGoal:) parent:v];
    [self button:@"Remove" frame:NSMakeRect(311,52,96,32) action:@selector(unsetGoal:) parent:v];
    self.goalMessage=[self label:@"" frame:NSMakeRect(19,90,381,34) size:12 weight:NSFontWeightRegular parent:v];
    self.goalMessage.maximumNumberOfLines=2; self.goalMessage.cell.wraps=YES;
    [self label:@"Style profile" frame:NSMakeRect(19,134,280,22) size:15 weight:NSFontWeightSemibold parent:v];
    self.summary=[self editor:@"Style profile and reading level" frame:NSMakeRect(18,164,384,178) parent:v];
    self.summary.editable=NO;self.summary.font=[NSFont systemFontOfSize:13];
    [self button:@"Open text file…" frame:NSMakeRect(12,352,181,34) action:@selector(openText:) parent:v];
    self.saveTextButton=[self button:@"Save rewrite…" frame:NSMakeRect(192,352,215,34) action:@selector(saveText:) parent:v];
    [self label:@"Theme" frame:NSMakeRect(19,406,75,25) size:13 weight:NSFontWeightSemibold parent:v];
    self.theme=[NSSegmentedControl segmentedControlWithLabels:@[@"System",@"Light",@"Dark"] trackingMode:NSSegmentSwitchTrackingSelectOne target:self action:@selector(switchTheme:)];
    self.theme.selectedSegment=0;self.theme.frame=NSMakeRect(100,401,300,30);
    self.theme.segmentDistribution=NSSegmentDistributionFillEqually;[v addSubview:self.theme];
    self.shortcutLabel=[self label:@"" frame:NSMakeRect(19,445,382,23) size:12 weight:NSFontWeightMedium parent:v];
    NSTextField *help=[self label:@"Paste separate paragraphs in My voice. Samples and settings last until you quit. Grade estimates need 30 words and two sentences." frame:NSMakeRect(19,470,383,51) size:12 weight:NSFontWeightRegular parent:v];
    help.maximumNumberOfLines=3;help.cell.wraps=YES;help.textColor=NSColor.secondaryLabelColor;
}
- (void)switchTheme:(id)sender {
    NSInteger k=self.theme.selectedSegment;
    NSAppearance *appearance=k==0?nil:[NSAppearance appearanceNamed:k==1?NSAppearanceNameAqua:NSAppearanceNameDarkAqua];
    NSApp.appearance=appearance;self.popover.appearance=appearance;
}
- (NSString *)goalStatus {
    if(!self.goal)return @"Apply a limit to try extra phrase edits. Review each change.";
    if(!self.result.string.length)return [NSString stringWithFormat:@"Target of %ld words.",(long)self.goal];
    NSDictionary *r=[self reviewText:self.result.string];
    if(!r)return @"Shorten the draft to check the word limit.";
    NSInteger count=[r[@"words"] integerValue];
    if(count>self.goal)return [NSString stringWithFormat:@"%ld words · %ld over. Try trimming a long sentence.",(long)count,(long)(count-self.goal)];
    return [NSString stringWithFormat:@"%ld of %ld words · Within limit.",(long)count,(long)self.goal];
}
- (void)showTools:(id)sender {
    if(!self.result.editable&&self.source.string.length)[self refresh];
    self.mainPage.hidden=YES;self.tools.hidden=NO;
    self.goalField.stringValue=self.goal?@(self.goal).stringValue:@"";
    self.goalMessage.stringValue=[self goalStatus];
    self.saveTextButton.enabled=self.result.string.length>0;
    self.shortcutLabel.stringValue=self.hotKey?@"Show or hide Folio from any app with ⌃⌥F":@"Use the menu bar pencil to open Folio.";
    NSDictionary *r=[self reviewText:self.source.string], *b=[self reviewText:self.result.string];
    if(![r[@"words"] integerValue]){self.summary.string=@"Add a draft to see your writing profile.";return;}
    NSDictionary *s=r[@"style"],*ref=s[@"reference"];
    NSMutableString *out=[NSMutableString string];
    for(NSDictionary *row in @[r,b?:@{}]){
        if(!row[@"words"])continue;
        id grade=row[@"grade"];
        [out appendFormat:@"%@   ·   %@ words   ·   %@\n",row==r?@"Original":@"Rewrite",row[@"words"],[grade isKindOfClass:NSNumber.class]?[NSString stringWithFormat:@"Grade ~%@",grade]:@"Grade unavailable"];
    }
    [out appendFormat:@"\nOriginal   ·   %@ words per sentence\n%@%% long words   ·   %@ transitions and %@ punctuation marks per 100 words\n",r[@"pace"],s[@"longWords"],s[@"transitions"],s[@"punctuation"]];
    if(ref){
        [out appendFormat:@"\nSamples   ·   %@ words per sentence\n%@%% long words   ·   %@ transitions and %@ punctuation marks per 100 words\n\n",ref[@"pace"],ref[@"longWords"],ref[@"transitions"],ref[@"punctuation"]];
        [out appendString:[(NSArray *)s[@"advice"] count]?[s[@"advice"] componentsJoinedByString:@" "]:@"The original is close to your samples on these measures."];
    }else [out appendString:@"\nAdd examples under My voice to compare your writing."];
    self.summary.string=out;[self.summary scrollRangeToVisible:NSMakeRange(0,0)];
}
- (void)closeTools:(id)sender {
    self.tools.hidden=YES;self.mainPage.hidden=NO;self.summary.string=@"";
    [self.source.window makeFirstResponder:self.source];
}
- (BOOL)allowReplace:(NSString *)question {
    NSPopoverBehavior old=self.popover.behavior;self.popover.behavior=NSPopoverBehaviorApplicationDefined;
    NSAlert *a=[NSAlert new];a.messageText=question;
    [a addButtonWithTitle:@"Cancel"];[a addButtonWithTitle:@"Replace"];
    BOOL allow=[a runModal]==NSAlertSecondButtonReturn;
    self.popover.behavior=old;return allow;
}
- (void)applyGoal:(id)sender {
    NSString *raw=[self.goalField.stringValue stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
    NSInteger n=raw.integerValue;
    if(raw.length&&(n<1||n>30000||[raw rangeOfCharacterFromSet:[NSCharacterSet characterSetWithCharactersInString:@"0123456789"].invertedSet].location!=NSNotFound)){
        self.goalMessage.stringValue=@"Use a whole number from 1 to 30,000.";return;
    }
    if(n!=self.goal){
        if(self.custom&&![self allowReplace:@"Replace your manual edits with a new rewrite?"])return;
        self.goal=n;[self refresh];
    }
    [self closeTools:nil];
}
- (void)unsetGoal:(id)sender {self.goalField.stringValue=@"";[self applyGoal:nil];}
- (void)openText:(id)sender {
    if(self.source.string.length&&![self allowReplace:@"Replace your current draft and rewrite?"])return;
    self.popover.behavior=NSPopoverBehaviorApplicationDefined;
    NSOpenPanel *panel=[NSOpenPanel openPanel];panel.allowsMultipleSelection=NO;
    panel.allowedContentTypes=@[UTTypePlainText,[UTType typeWithFilenameExtension:@"md"]];
    NSModalResponse response=[panel runModal];self.popover.behavior=NSPopoverBehaviorTransient;
    if(response!=NSModalResponseOK)return;
    NSNumber *size=nil;[panel.URL getResourceValue:&size forKey:NSURLFileSizeKey error:nil];
    NSString *value=size&&size.unsignedLongLongValue<=120000?[NSString stringWithContentsOfURL:panel.URL encoding:NSUTF8StringEncoding error:nil]:nil;
    value=[[value stringByReplacingOccurrencesOfString:@"\r\n" withString:@"\n"] stringByReplacingOccurrencesOfString:@"\r" withString:@"\n"];
    if(![value stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet].length||value.length>MaxDraft||[value rangeOfString:@"\0"].location!=NSNotFound){
        self.goalMessage.stringValue=@"Choose a UTF-8 text file with 1 to 30,000 characters.";return;
    }
    self.source.string=value;[self refresh];[self closeTools:nil];
}
- (void)saveText:(id)sender {
    if(!self.result.string.length)return;
    self.popover.behavior=NSPopoverBehaviorApplicationDefined;
    NSSavePanel *panel=[NSSavePanel savePanel];panel.nameFieldStringValue=@"Folio-Rewrite.txt";
    panel.allowedContentTypes=@[UTTypePlainText,[UTType typeWithFilenameExtension:@"md"]];
    NSModalResponse response=[panel runModal];self.popover.behavior=NSPopoverBehaviorTransient;
    if(response!=NSModalResponseOK)return;
    BOOL saved=[self.result.string writeToURL:panel.URL atomically:YES encoding:NSUTF8StringEncoding error:nil];
    self.goalMessage.stringValue=saved?@"Saved the rewrite. The original and samples were excluded.":@"Could not save the file. Try another folder.";
}

- (void)buildCheckPage:(Surface *)root {
    self.checkPage=[[Surface alloc] initWithFrame:root.bounds];
    [root addSubview:self.checkPage];self.checkPage.hidden=YES;
    NSView *v=self.checkPage;
    [self label:@"Writing check" frame:NSMakeRect(18,14,245,29) size:21 weight:NSFontWeightBold parent:v];
    [self link:@"Done" frame:NSMakeRect(337,14,68,29) action:@selector(closeCheck:) parent:v];
    self.checkTabs=[NSSegmentedControl segmentedControlWithLabels:@[@"Original",@"Rewrite"] trackingMode:NSSegmentSwitchTrackingSelectOne target:self action:@selector(selectCheck:)];
    self.checkTabs.frame=NSMakeRect(16,53,388,30);self.checkTabs.segmentDistribution=NSSegmentDistributionFillEqually;
    [v addSubview:self.checkTabs];
    self.stats=[self label:@"" frame:NSMakeRect(19,94,383,20) size:13 weight:NSFontWeightSemibold parent:v];
    self.pace=[self label:@"" frame:NSMakeRect(19,117,383,18) size:12 weight:NSFontWeightRegular parent:v];
    self.pace.textColor=NSColor.secondaryLabelColor;
    self.preview=[self editor:@"Selected passage" frame:NSMakeRect(18,145,384,161) parent:v];
    self.preview.editable=NO;self.preview.selectable=YES;
    self.finding=[self label:@"" frame:NSMakeRect(19,318,382,24) size:15 weight:NSFontWeightSemibold parent:v];
    self.advice=[self label:@"" frame:NSMakeRect(19,346,382,50) size:13 weight:NSFontWeightRegular parent:v];
    self.advice.maximumNumberOfLines=3;self.advice.cell.wraps=YES;self.advice.lineBreakMode=NSLineBreakByWordWrapping;
    self.prevHit=[self button:@"Previous" frame:NSMakeRect(12,407,105,32) action:@selector(stepHit:) parent:v];
    self.nextHit=[self button:@"Next" frame:NSMakeRect(117,407,81,32) action:@selector(stepHit:) parent:v];
    self.goHit=[self button:@"Go to text" frame:NSMakeRect(271,405,136,36) action:@selector(jumpHit:) parent:v];
    self.goHit.bezelColor=NSColor.controlAccentColor;
    NSTextField *guide=[self label:@"These are style suggestions. Folio can’t determine who wrote a passage. AI detection is off." frame:NSMakeRect(19,458,382,52) size:12 weight:NSFontWeightRegular parent:v];
    guide.maximumNumberOfLines=3;guide.cell.wraps=YES;guide.lineBreakMode=NSLineBreakByWordWrapping;
    guide.textColor=NSColor.secondaryLabelColor;
}
- (NSDictionary *)reviewText:(NSString *)text {
    if(text.length>MaxDraft)return nil;
    self.engine.exception=nil;
    JSValue *value=[self.engine[@"folioReview"] callWithArguments:@[text,self.voiceText?:@""]];
    if(self.engine.exception || !value.isObject)return nil;
    NSDictionary *data=[value toDictionary];
    if(![data[@"findings"] isKindOfClass:NSArray.class])return nil;
    for(NSDictionary *note in data[@"findings"]){
        NSUInteger a=[note[@"start"] unsignedIntegerValue],b=[note[@"end"] unsignedIntegerValue];
        if(b<=a||b>text.length)return nil;
    }
    return data;
}
- (NSRange)hitRange {
    if(self.hit>=self.hits.count)return NSMakeRange(0,0);
    NSDictionary *note=self.hits[self.hit];
    NSUInteger start=[note[@"start"] unsignedIntegerValue];
    return NSMakeRange(start,[note[@"end"] unsignedIntegerValue]-start);
}
- (void)drawHit {
    [self clearHighlights:self.preview];
    self.prevHit.enabled=self.hit>0;self.nextHit.enabled=self.hit+1<self.hits.count;
    self.goHit.enabled=self.hits.count>0;
    if(!self.hits.count){
        self.finding.stringValue=@"No matching patterns";
        self.advice.stringValue=@"Read it aloud and check your facts. These rules cover only a few writing patterns.";
        [self.preview scrollRangeToVisible:NSMakeRange(0,0)];return;
    }
    NSDictionary *note=self.hits[self.hit];
    self.finding.stringValue=[NSString stringWithFormat:@"%lu of %lu%@   ·   %@",(unsigned long)self.hit+1,(unsigned long)self.hits.count,self.capped?@"+":@"",note[@"title"]];
    self.advice.stringValue=note[@"tip"];
    NSRange range=[self hitRange];
    [self.preview.layoutManager addTemporaryAttribute:NSBackgroundColorAttributeName value:[NSColor.systemOrangeColor colorWithAlphaComponent:.35] forCharacterRange:range];
    [self.preview scrollRangeToVisible:range];
}
- (void)stepHit:(NSButton *)sender {
    if(sender==self.prevHit && self.hit)self.hit--;
    if(sender==self.nextHit && self.hit+1<self.hits.count)self.hit++;
    [self drawHit];
}
- (void)selectCheck:(id)sender {
    NSTextView *active=self.checkTabs.selectedSegment==0?self.source:self.result;
    NSTextView *other=active==self.source?self.result:self.source;
    NSDictionary *r=[self reviewText:active.string],*alt=[self reviewText:other.string];
    self.hits=r[@"findings"];self.hit=0;self.capped=[r[@"truncated"] boolValue];
    self.preview.string=r?active.string:@"";
    [self drawHit];
    if(!r){
        self.stats.stringValue=@"Check unavailable";self.pace.stringValue=@"";
        self.finding.stringValue=@"Try a shorter section";self.advice.stringValue=@"Use up to 30,000 characters.";return;
    }
    NSInteger delta=[r[@"words"] integerValue]-[alt[@"words"] integerValue];
    NSString *diff=active==self.result&&alt?[NSString stringWithFormat:@"    ·    %+ld vs original",(long)delta]:@"";
    self.stats.stringValue=[NSString stringWithFormat:@"%@ words    ·    %@ sentences%@",r[@"words"],r[@"sentences"],diff];
    NSString *voice=[r[@"samplePace"] integerValue]>0?[NSString stringWithFormat:@"    ·    Your sample %@",r[@"samplePace"]]:@"";
    self.pace.stringValue=[NSString stringWithFormat:@"Words per sentence    ·    Avg %@    ·    Longest %@%@",r[@"pace"],r[@"longest"],voice];
}
- (void)showCheck:(id)sender {
    if(!self.result.editable && self.source.string.length)[self refresh];
    if(!self.source.string.length||self.source.string.length>MaxDraft)return;
    self.mainPage.hidden=YES;self.checkPage.hidden=NO;
    self.checkTabs.selectedSegment=0;
    [self.checkTabs setEnabled:self.result.string.length>0 forSegment:1];
    [self selectCheck:nil];
    [self.checkTabs.window makeFirstResponder:self.checkTabs];
}
- (void)closeCheck:(id)sender {
    self.preview.string=@"";self.hits=@[];self.hit=0;
    self.checkPage.hidden=YES;self.mainPage.hidden=NO;
    [self.source.window makeFirstResponder:self.source];
}
- (void)jumpHit:(id)sender {
    NSTextView *dest=self.checkTabs.selectedSegment==0?self.source:self.result;
    NSRange r=[self hitRange];[self closeCheck:nil];
    if(r.length && NSMaxRange(r)<=dest.string.length){
        [dest.window makeFirstResponder:dest];[dest setSelectedRange:r];[dest scrollRangeToVisible:r];
    }
}

- (void)resetNotice {
    self.notice.stringValue=self.hint.length?self.hint:(self.changes.count?@"Highlighted words changed. Check the meaning before copying.":@"No matching phrases. You can edit the rewrite directly.");
    if(self.goal)self.notice.stringValue=[self goalStatus];
    if(self.changes.count>=240)self.notice.stringValue=@"Showing the first 240 edits. Try a shorter section for a full review.";
}
- (void)clearHighlights:(NSTextView *)v {
    [v.layoutManager removeTemporaryAttribute:NSBackgroundColorAttributeName forCharacterRange:NSMakeRange(0,v.string.length)];
}
- (void)refresh {
    [NSObject cancelPreviousPerformRequestsWithTarget:self selector:@selector(refresh) object:nil];
    NSString *s=self.source.string;
    self.appliedMode=self.mode.selectedSegment;
    self.review.title=@"Review edits";self.custom=NO;self.sendToClipboard.title=@"Copy rewrite";
    self.blocked=[NSMutableIndexSet indexSet];self.changes=@[];self.hint=@"";
    self.checkButton.enabled=s.length>0 && s.length<=MaxDraft;
    self.sample.hidden=s.length>0;self.result.string=@"";self.review.enabled=NO;
    self.result.editable=NO;self.sendToClipboard.enabled=NO;self.status.stringValue=@"";self.count.stringValue=@"";
    [self clearHighlights:self.source];
    if(![s stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet].length){
        self.notice.stringValue=@"Paste writing above or try the example. Text stays on this Mac.";return;
    }
    if(s.length>MaxDraft){self.notice.stringValue=@"Use a section of up to 30,000 characters.";return;}
    NSDictionary *answer=[self analyse:s mode:self.mode.selectedSegment sample:self.voiceText];
    if(!answer){self.notice.stringValue=@"Couldn’t prepare the rewrite. Your original is unchanged.";return;}
    self.changes=answer[@"changes"];self.hint=answer[@"hint"];
    self.count.stringValue=[NSString stringWithFormat:@"%@ %@",answer[@"count"],[answer[@"count"] integerValue]==1?@"word":@"words"];
    self.review.enabled=self.changes.count>0;[self displayChanges];
}
- (void)displayChanges {
    [self clearHighlights:self.source];[self clearHighlights:self.result];
    NSString *src=self.source.string;
    NSMutableString *out=[NSMutableString string];NSMutableArray *ranges=[NSMutableArray array];
    NSUInteger at=0,index=0;
    for(NSDictionary *d in self.changes){
        if([self.blocked containsIndex:index++])continue;
        NSUInteger a=[d[@"start"] unsignedIntegerValue],b=[d[@"end"] unsignedIntegerValue];
        if(b>src.length||a<at){[self refresh];return;}
        [out appendString:[src substringWithRange:NSMakeRange(at,a-at)]];
        NSString *after=d[@"after"];
        [ranges addObject:[NSValue valueWithRange:NSMakeRange(out.length,after.length)]];
        [out appendString:after];at=b;
        [self.source.layoutManager addTemporaryAttribute:NSBackgroundColorAttributeName value:[NSColor.systemOrangeColor colorWithAlphaComponent:.22] forCharacterRange:NSMakeRange(a,b-a)];
    }
    [out appendString:[src substringFromIndex:at]];
    if(out.length>MaxDraft){
        [self clearHighlights:self.source];
        [self.blocked addIndexesInRange:NSMakeRange(0,self.changes.count)];
        self.result.string=src;self.result.editable=YES;self.sendToClipboard.enabled=YES;
        self.status.stringValue=@"Original kept";
        self.notice.stringValue=@"This rewrite would exceed 30,000 characters. Try a shorter section.";
        return;
    }
    self.result.string=out;self.result.editable=YES;self.sendToClipboard.enabled=out.length>0;
    [self.result scrollRangeToVisible:NSMakeRange(0,0)];
    for(NSValue *v in ranges)[self.result.layoutManager addTemporaryAttribute:NSBackgroundColorAttributeName value:[NSColor.systemGreenColor colorWithAlphaComponent:.20] forCharacterRange:v.rangeValue];
    self.status.stringValue=[NSString stringWithFormat:@"%lu %@",(unsigned long)ranges.count,ranges.count==1?@"edit":@"edits"];
    self.sendToClipboard.title=@"Copy rewrite";[self resetNotice];
}
- (void)textDidChange:(NSNotification *)notification {
    if(notification.object==self.source){
        self.checkButton.enabled=self.source.string.length>0 && self.source.string.length<=MaxDraft;
        self.review.enabled=NO;self.sendToClipboard.enabled=NO;self.result.editable=NO;
        self.result.string=@"";self.notice.stringValue=@"";
        [NSObject cancelPreviousPerformRequestsWithTarget:self selector:@selector(refresh) object:nil];
        [self performSelector:@selector(refresh) withObject:nil afterDelay:.11];
    }else if(notification.object==self.result){
        self.custom=YES;[self clearHighlights:self.result];[self clearHighlights:self.source];
        self.review.title=@"Reset rewrite";self.review.enabled=YES;self.status.stringValue=@"Edited by you";
        self.sendToClipboard.enabled=self.result.string.length>0;self.sendToClipboard.title=@"Copy rewrite";
        self.notice.stringValue=self.goal?[self goalStatus]:@"Copy before changing the original, style or sample. Those changes rebuild the rewrite.";
    }else if(notification.object==self.voice){
        self.voiceNote.stringValue=[NSString stringWithFormat:@"%lu of 4,000 characters",(unsigned long)self.voice.string.length];
    }
}
- (BOOL)mayRebuild {
    return !self.custom || [self allowReplace:@"Replace your manual edits with a new rewrite?"];
}
- (BOOL)textView:(NSTextView *)view shouldChangeTextInRange:(NSRange)range replacementString:(NSString *)value {
    return view!=self.source || !value || [self mayRebuild];
}
- (void)modeChanged:(id)sender {
    if(self.mode.selectedSegment==self.appliedMode)return;
    if(![self mayRebuild]){self.mode.selectedSegment=self.appliedMode;return;}
    [self refresh];
}
- (void)pasteDraft:(id)sender {
    NSString *s=[NSPasteboard.generalPasteboard stringForType:NSPasteboardTypeString];
    if(!s.length){self.notice.stringValue=@"Copy some text first, then click Paste.";return;}
    if(s.length>MaxDraft){self.notice.stringValue=@"Clipboard text is too long. Copy up to 30,000 characters.";return;}
    if(![self mayRebuild])return;
    self.source.string=s;[self.source scrollRangeToVisible:NSMakeRange(0,0)];[self refresh];
}
- (void)copyDraft:(id)sender {
    if(!self.sendToClipboard.enabled||!self.result.string.length)return;
    NSPasteboard *p=NSPasteboard.generalPasteboard;[p clearContents];
    BOOL ok=[p setString:self.result.string forType:NSPasteboardTypeString];
    self.sendToClipboard.title=ok?@"Copied ✓":@"Copy rewrite";
    if(!ok)self.notice.stringValue=@"Select the rewrite and press ⌘C.";
}
- (void)clearDraft:(id)sender {
    if(sender && self.custom && ![self allowReplace:@"Clear the draft and your manual edits?"])return;
    self.source.string=@"";[self refresh];[self.source.window makeFirstResponder:self.source];
}
- (void)clearAll:(id)sender {
    if(sender && self.custom && ![self allowReplace:@"Clear the draft, manual edits, word limit and samples?"])return;
    self.goal=0;self.summary.string=@"";self.goalField.stringValue=@"";
    self.voiceText=@"";self.voice.string=@"";self.voiceButton.title=@"My voice";
    [self clearDraft:nil];self.notice.stringValue=@"Draft and sample cleared. Clipboard contents are unchanged.";
}
- (void)example:(id)sender {if(!self.source.string.length){self.source.string=Example;[self refresh];}}
- (void)showVoice:(id)sender {
    self.voice.string=self.voiceText;self.voiceNote.stringValue=@"Up to 4,000 characters. Paste with ⌘V.";
    self.mainPage.hidden=YES;self.voicePage.hidden=NO;[self.voice.window makeFirstResponder:self.voice];
}
- (void)cancelVoice:(id)sender {
    self.voice.string=@"";self.mainPage.hidden=NO;self.voicePage.hidden=YES;
    [self.source.window makeFirstResponder:self.source];
}
- (void)useVoice:(id)sender {
    if(self.voice.string.length>4000){self.voiceNote.stringValue=@"Use up to 4,000 characters.";return;}
    NSString *next=[self.voice.string stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
    if([next isEqualToString:self.voiceText]){[self cancelVoice:nil];return;}
    if(![self mayRebuild])return;
    self.voiceText=next;
    self.voiceButton.title=self.voiceText.length?@"My voice ✓":@"My voice";
    [self cancelVoice:nil];[self refresh];
}
- (void)removeVoice:(id)sender {self.voice.string=@"";[self useVoice:nil];}
- (void)toggleEdit:(NSMenuItem *)sender {
    NSUInteger i=sender.tag;if(i>=self.changes.count)return;
    if([self.blocked containsIndex:i])[self.blocked removeIndex:i];else [self.blocked addIndex:i];
    [self displayChanges];
}
- (void)reviewEdits:(id)sender {
    if(self.custom){if([self mayRebuild])[self refresh];return;}
    NSMenu *menu=[[NSMenu alloc] initWithTitle:@"Review edits"];
    [menu addItemWithTitle:@"Uncheck an edit to keep your wording" action:nil keyEquivalent:@""];
    [menu addItem:NSMenuItem.separatorItem];
    NSInteger i=0;
    for(NSDictionary *e in self.changes){
        NSString *label=[NSString stringWithFormat:@"%@  →  %@",e[@"before"],e[@"after"]];
        if(label.length>58)label=[@"…" stringByAppendingString:[label substringFromIndex:label.length-55]];
        NSMenuItem *item=[menu addItemWithTitle:label action:@selector(toggleEdit:) keyEquivalent:@""];
        item.toolTip=e[@"reason"];item.tag=i;item.target=self;item.state=[self.blocked containsIndex:i++]?NSControlStateValueOff:NSControlStateValueOn;
    }
    [menu popUpMenuPositioningItem:nil atLocation:NSMakePoint(0,self.review.bounds.size.height) inView:self.review];
}
- (void)quit:(id)sender {[NSApp terminate:nil];}
- (void)show {
    if(self.popover.shown)return;
    [NSApp activate];
    [self.popover showRelativeToRect:self.item.button.bounds ofView:self.item.button preferredEdge:NSRectEdgeMinY];
    [self.source.window makeKeyWindow];[self.source.window makeFirstResponder:self.source];
}
- (void)toggle:(id)sender {
    if(self.popover.shown)[self.popover performClose:nil];else [self show];
}
- (void)popoverDidClose:(NSNotification *)notification {
    if(!self.tools.hidden)[self closeTools:nil];
    if(!self.voicePage.hidden)[self cancelVoice:nil];
    if(!self.checkPage.hidden)[self closeCheck:nil];
    self.sendToClipboard.title=@"Copy rewrite";
}
- (BOOL)applicationShouldHandleReopen:(NSApplication *)sender hasVisibleWindows:(BOOL)visible {
    [self show];return YES;
}
- (void)installMenu {
    NSMenu *bar=[NSMenu new];
    NSMenuItem *a=[bar addItemWithTitle:@"Folio" action:nil keyEquivalent:@""];
    a.submenu=[[NSMenu alloc] initWithTitle:@"Folio"];
    [a.submenu addItemWithTitle:@"Quit Folio" action:@selector(terminate:) keyEquivalent:@"q"];
    NSMenuItem *edit=[bar addItemWithTitle:@"Edit" action:nil keyEquivalent:@""];
    edit.submenu=[[NSMenu alloc] initWithTitle:@"Edit"];
    [edit.submenu addItemWithTitle:@"Cut" action:@selector(cut:) keyEquivalent:@"x"];
    [edit.submenu addItemWithTitle:@"Copy" action:@selector(copy:) keyEquivalent:@"c"];
    [edit.submenu addItemWithTitle:@"Paste" action:@selector(paste:) keyEquivalent:@"v"];
    [edit.submenu addItemWithTitle:@"Select All" action:@selector(selectAll:) keyEquivalent:@"a"];
    NSApp.mainMenu=bar;
}
static OSStatus handleFolioKey(EventHandlerCallRef next,EventRef event,void *context){
    EventHotKeyID identifier={0};
    if(GetEventParameter(event,kEventParamDirectObject,typeEventHotKeyID,NULL,sizeof(identifier),NULL,&identifier)!=noErr||
       identifier.signature!='Foli'||identifier.id!=1)return eventNotHandledErr;
    Sheet *app=(__bridge Sheet *)context;
    if(!NSApp.modalWindow)[app toggle:nil];
    return noErr;
}
- (void)installShortcut {
    EventTypeSpec spec={kEventClassKeyboard,kEventHotKeyPressed};
    EventHotKeyID key={'Foli',1};EventHotKeyRef ref=NULL;
    if(InstallApplicationEventHandler(handleFolioKey,1,&spec,(__bridge void*)self,NULL)==noErr &&
       RegisterEventHotKey(kVK_ANSI_F,controlKey|optionKey,key,GetApplicationEventTarget(),0,&ref)==noErr)self.hotKey=ref;
}
- (void)applicationWillTerminate:(NSNotification *)note {
    if(self.hotKey)UnregisterEventHotKey(self.hotKey);
}
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    [self installMenu];
    if(![self loadEngine]){[NSApp terminate:nil];return;}
    [self build];
    [self installShortcut];
    self.item=[NSStatusBar.systemStatusBar statusItemWithLength:NSVariableStatusItemLength];
    NSStatusBarButton *b=self.item.button;
    NSImage *icon=[NSImage imageWithSystemSymbolName:@"pencil.line" accessibilityDescription:@"Folio"];
    if(icon){icon.template=YES;b.image=icon;}else b.title=@"F";
    b.toolTip=@"Folio · Offline writing editor";[b setAccessibilityLabel:@"Folio"];
    b.target=self;b.action=@selector(toggle:);
    [self performSelector:@selector(show) withObject:nil afterDelay:.25];
}
@end

static int checkEngine(Sheet *app){
    if(![app loadEngine])return 1;
    NSArray *cases=@[
        @[Example,@1,@"",@"We do not need to use every new tool.\n\nTo save time, I decided to keep the one I already know."],
        @[@"💡 I do not like this color. “In order to.” $12.00",@1,@"I don't like that colour.",@"💡 I don't like this colour. “In order to.” $12.00"],
        @[@"We do not utilize that.",@2,@"",@"We don't use that."],
        @[@"Use the the tool.",@0,@"",@"Use the tool."],
        @[@"",@1,@"",@""]
    ];
    int code=2;
    for(NSArray *c in cases){
        NSDictionary *report=[app analyse:c[0] mode:[c[1] integerValue] sample:c[2]];
        if(!report)return code;
        NSMutableString *out=[c[0] mutableCopy];
        for(NSDictionary *edit in [report[@"changes"] reverseObjectEnumerator]){
            NSUInteger a=[edit[@"start"] unsignedIntegerValue],b=[edit[@"end"] unsignedIntegerValue];
            [out replaceCharactersInRange:NSMakeRange(a,b-a) withString:edit[@"after"]];
        }
        if(![out isEqualToString:c[3]])return code;
        code++;
    }
    NSDictionary *notes=[app reviewText:@"💡 This is a game-changer. We tried."];
    NSDictionary *first=[notes[@"findings"] firstObject];
    if(![first[@"title"] isEqual:@"Broad claim"] || [notes[@"sentences"] intValue]!=2)return 9;
    if(![[app reviewText:@"“A game-changer.”"][@"findings"] isEqual:@[]])return 10;
    if([app reviewText:[@"x" stringByPaddingToLength:30001 withString:@"x" startingAtIndex:0]])return 11;
    puts("Eight native engine checks passed.");return 0;
}
static int checks(Sheet *app){
    if(![app loadEngine])return 1;
    [app build];[app example:nil];
    if(![app.result.string isEqualToString:@"We do not need to use every new tool.\n\nTo save time, I decided to keep the one I already know."])return 2;
    app.mode.selectedSegment=2;[app refresh];
    if(![app.result.string hasPrefix:@"We don't need to use"])return 3;
    NSMenuItem *toggle=[NSMenuItem new];toggle.tag=1;[app toggleEdit:toggle];
    if(![app.result.string hasPrefix:@"We do not need to use"])return 4;
    app.source.string=@"💡 I do not like this color. “In order to.” $12.00";app.mode.selectedSegment=1;
    app.voice.string=@"I don't like that colour.";[app useVoice:nil];
    if(![app.result.string isEqualToString:@"💡 I don't like this colour. “In order to.” $12.00"])return 5;
    [app clearAll:nil];if(app.source.string.length||app.result.string.length||app.voiceText.length||app.sendToClipboard.enabled)return 6;
    [app example:nil];[app showCheck:nil];
    if(app.checkPage.hidden || !app.mainPage.hidden || !app.hits.count)return 7;
    [app jumpHit:nil];if(!app.source.selectedRange.length || app.preview.string.length)return 8;
    app.result.string=@"This is a game-changer.";app.custom=YES;
    [app showCheck:nil];app.checkTabs.selectedSegment=1;[app selectCheck:nil];
    if(app.hits.count!=1 || !app.custom)return 9;
    [app jumpHit:nil];if(![[app.result.string substringWithRange:app.result.selectedRange] isEqual:@"game-changer"])return 10;
    [app clearAll:nil];if(app.preview.string.length || app.hits.count || app.checkButton.enabled)return 11;
    app.source.string=@"We are able to provide assistance to students.";app.mode.selectedSegment=1;[app refresh];
    [app showTools:nil];if(app.tools.hidden||!app.summary.string.length)return 12;
    app.goalField.stringValue=@"4";[app applyGoal:nil];
    if(![app.result.string isEqual:@"We can help students."]||![app.notice.stringValue containsString:@"Within limit"])return 13;
    [app showTools:nil];app.goalField.stringValue=@"1";[app applyGoal:nil];
    if(![app.notice.stringValue containsString:@"over"])return 14;
    [app clearAll:nil];if(app.goal||app.summary.string.length)return 15;
    app.source.string=@"I do not have the ability to dance.";[app refresh];
    if(![app.result.string isEqual:app.source.string])return 16;
    app.result.string=@"Manual ending.";app.custom=YES;
    [app modeChanged:nil];[app showVoice:nil];[app useVoice:nil];
    if(!app.custom||![app.result.string isEqual:@"Manual ending."])return 17;
    [app clearAll:nil];
    app.source.string=[@"alot " stringByPaddingToLength:MaxDraft withString:@"x " startingAtIndex:0];[app refresh];
    if(![app.result.string isEqual:app.source.string]||![app.notice.stringValue containsString:@"30,000"])return 18;
    puts("Native tests passed. No clipboard access.");return 0;
}
int main(int argc,const char *argv[]){
    @autoreleasepool {
        if(argc>1 && strcmp(argv[1],"--self-test")==0)return checkEngine([Sheet new]);
        [NSApplication sharedApplication];
        BOOL testUI=argc>1 && strcmp(argv[1],"--ui-test")==0;
        [NSApp setActivationPolicy:testUI?NSApplicationActivationPolicyProhibited:NSApplicationActivationPolicyAccessory];
        __attribute__((objc_precise_lifetime)) Sheet *app=[Sheet new];
        if(testUI)return checks(app);
        NSApp.delegate=app;
        [NSApp run];
        (void)app;
    }
    return 0;
}
