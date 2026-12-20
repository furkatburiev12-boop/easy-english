"""A1 phonemic transcription normalization, using conventional British IPA to match Ryan/Sonia.
Apply only to A1 dictionary cards; no audio is replaced.
"""
import re
# Common diphthongs and long vowels are a single vowel nucleus.
NUCLEI=re.compile(r"eɪ|aɪ|ɔɪ|əʊ|aʊ|ɪə|eə|ʊə|iː|uː|ɑː|ɔː|ɜː|[aeiouæɛɑɒɔʌəɜɪʊɐ]")
OVERRIDES={}
def load(text):
    for line in text.strip().splitlines():
        k,v=line.split('|')
        OVERRIDES[k]=v
load("""
afternoon|ˌɑːftəˈnuːn
arrival|əˈraɪvəl
arrive|əˈraɪv
banana|bəˈnɑːnə
departure|dɪˈpɑːtʃə
eleven|ɪˈlevən
eraser|ɪˈreɪzə
get dressed|ɡet ˈdrest
goodbye|ɡʊdˈbaɪ
hotel|həʊˈtel
introduce|ˌɪntrəˈdjuːs
museum|mjuˈziːəm
today|təˈdeɪ
tomato|təˈmɑːtəʊ
tomorrow|təˈmɒrəʊ
aunt|ɑːnt
family|ˈfæməli
parents|ˈpeərənts
grandmother|ˈɡrændmʌðə
grandfather|ˈɡrændfɑːðə
grandson|ˈɡrændsʌn
granddaughter|ˈɡrændɔːtə
relative|ˈrelətɪv
one|wʌn
thirteen|ˌθɜːˈtiːn
fourteen|ˌfɔːˈtiːn
fifteen|ˌfɪfˈtiːn
sixteen|ˌsɪksˈtiːn
seventeen|ˌsevənˈtiːn
eighteen|ˌeɪˈtiːn
nineteen|ˌnaɪnˈtiːn
zero|ˈzɪərəʊ
hundred|ˈhʌndrəd
million|ˈmɪljən
cabbage|ˈkæbɪdʒ
carrot|ˈkærət
cucumber|ˈkjuːkʌmbə
orange|ˈɒrɪndʒ
salt|sɔːlt
apricot|ˈeɪprɪkɒt
bathroom|ˈbɑːθruːm
classroom|ˈklɑːsruːm
curtain|ˈkɜːtən
balcony|ˈbælkəni
answer|ˈɑːnsə
lesson|ˈlesən
subject|ˈsʌbdʒɪkt
blanket|ˈblæŋkɪt
exercise|ˈeksəsaɪz
wake up|ˌweɪk ˈʌp
wash up|ˌwɒʃ ˈʌp
uniform|ˈjuːnɪfɔːm
trousers|ˈtraʊzəz
black|blæk
jacket|ˈdʒækɪt
hat|hæt
cat|kæt
rabbit|ˈræbɪt
camel|ˈkæməl
sheep|ʃiːp
bank|bæŋk
near|nɪə
library|ˈlaɪbrəri
restaurant|ˈrestrɒnt
bakery|ˈbeɪkəri
fountain|ˈfaʊntɪn
autumn|ˈɔːtəm
season|ˈsiːzən
mountain|ˈmaʊntən
passport|ˈpɑːspɔːt
taxi|ˈtæksi
map|mæp
platform|ˈplætfɔːm
country|ˈkʌntri
ticket|ˈtɪkɪt
suitcase|ˈsuːtkeɪs
good night|ˌɡʊd ˈnaɪt
thank you|ˈθæŋk juː
see you|ˈsiː juː
excuse me|ɪkˈskjuːz miː
ice cream|ˈaɪs kriːm
washing machine|ˈwɒʃɪŋ məˌʃiːn
""")
def normalize(word,ipa):
    if word in OVERRIDES:return OVERRIDES[word]
    ipa=ipa.replace('ɹ','r').replace('ɛ','e').replace('ɐ','ə')
    ipa=re.sub(r'a(?![ɪʊ])','æ',ipa)
    if ' ' not in ipa:
        # In the legacy machine-generated string, onset consonants were often placed before
        # the stress mark. In a standalone one-syllable word no stress mark is needed.
        if len(NUCLEI.findall(ipa))==1:
            return ipa.replace('ˈ','').replace('ˌ','')
        if 'ˈ' in ipa:
            first=ipa.index('ˈ')
            if first and not NUCLEI.search(ipa[:first]):
                ipa='ˈ'+ipa[:first]+ipa[first+1:]
    return ipa
