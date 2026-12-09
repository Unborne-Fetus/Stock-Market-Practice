// Decode recorded IEX TOPS 1.6 regular-session last sales from a gzip PCAP stream.
// No live exchange connection, no orders. The capture must include end-of-session events.
package main
import("bufio";"compress/gzip";"encoding/binary";"encoding/json";"errors";"fmt";"io";"os";"strings";"time")
type Trade struct{Price float64 `json:"price"`; Time int64 `json:"time"`; ID uint64 `json:"-"`}
type Decoder struct{wanted map[string]bool; trades map[string]map[uint64]Trade; canceled map[string]map[uint64]bool; end bool; day string; loc *time.Location}
var le=binary.LittleEndian
func(d *Decoder) packet(p []byte,link uint32) error{
 var offset int; var kind uint16
 switch link{case 1:if len(p)<14{return nil};offset=14;kind=binary.BigEndian.Uint16(p[12:14]);for kind==0x8100||kind==0x88a8{if len(p)<offset+4{return nil};kind=binary.BigEndian.Uint16(p[offset+2:offset+4]);offset+=4}
 case 101,228:offset=0;kind=0x800
 case 113:if len(p)<16{return nil};offset=16;kind=binary.BigEndian.Uint16(p[14:16])
 case 276:if len(p)<20{return nil};offset=20;kind=binary.BigEndian.Uint16(p[:2])
 default:return fmt.Errorf("unsupported PCAP link type %d",link)}
 if kind!=0x800||len(p)<offset+20||p[offset]>>4!=4{return nil}
 ip:=p[offset:];ihl:=int(ip[0]&15)*4
 if ihl<20||len(ip)<ihl+8||ip[9]!=17||binary.BigEndian.Uint16(ip[6:8])&0x3fff!=0{return nil}
 udp:=ip[ihl:];n:=int(binary.BigEndian.Uint16(udp[4:6]));if n<8||n>len(udp){return nil};return d.segment(udp[8:n])
}
func(d *Decoder) segment(p []byte) error{
 if len(p)<40||p[0]!=1||le.Uint16(p[2:4])!=0x8003{return nil}
 n:=int(le.Uint16(p[12:14]));count:=int(le.Uint16(p[14:16]));if n>len(p)-40{return errors.New("truncated IEX segment")};p=p[40:40+n]
 for i:=0;i<count;i++{if len(p)<2{return errors.New("missing message length")};size:=int(le.Uint16(p[:2]));p=p[2:];if size==0||size>len(p){return errors.New("invalid message length")};d.message(p[:size]);p=p[size:]}
 if len(p)!=0{return errors.New("unexpected segment remainder")};return nil
}
func(d *Decoder) message(m []byte){
 if len(m)<10{return};stamp:=int64(le.Uint64(m[2:10]));t:=time.Unix(0,stamp).In(d.loc);if t.Format("20060102")!=d.day{return}
 if m[0]=='S'&&(m[1]=='C'||m[1]=='E'){d.end=true;return}
 if len(m)<38||(m[0]!='T'&&m[0]!='B'){return};symbol:=strings.ReplaceAll(strings.TrimSpace(string(m[10:18]))," ",".");if !d.wanted[symbol]{return}
 id:=le.Uint64(m[30:38]);if d.canceled[symbol]==nil{d.canceled[symbol]=map[uint64]bool{}}
 if m[0]=='B'{d.canceled[symbol][id]=true;delete(d.trades[symbol],id);return}
 if m[1]&0x60!=0||d.canceled[symbol][id]{return}
 minute:=t.Hour()*60+t.Minute();if minute<570||minute>960{return}
 price:=float64(int64(le.Uint64(m[22:30])))/10000;if price<=0{return}
 if d.trades[symbol]==nil{d.trades[symbol]=map[uint64]Trade{}}
 d.trades[symbol][id]=Trade{Price:price,Time:stamp/1000000,ID:id}
}
func(d *Decoder) result()map[string]Trade{out:=map[string]Trade{};for k,ts:=range d.trades{for _,t:=range ts{old:=out[k];if t.Time>old.Time||(t.Time==old.Time&&t.ID>old.ID){out[k]=t}}};return out}
func run()error{
 if len(os.Args)!=3{return errors.New("usage: iex-decode YYYYMMDD SYMBOL,SYMBOL,...")}
 loc,e:=time.LoadLocation("America/New_York");if e!=nil{return e}
 d:=Decoder{wanted:map[string]bool{},trades:map[string]map[uint64]Trade{},canceled:map[string]map[uint64]bool{},day:os.Args[1],loc:loc};for _,k:=range strings.Split(os.Args[2],","){d.wanted[k]=true}
 z,e:=gzip.NewReader(os.Stdin);if e!=nil{return e};defer z.Close();r:=bufio.NewReaderSize(z,1024*1024)
 head:=make([]byte,24);if _,e=io.ReadFull(r,head);e!=nil{return e}
 var order binary.ByteOrder;switch string(head[:4]){case "\xd4\xc3\xb2\xa1","\x4d\x3c\xb2\xa1":order=binary.LittleEndian;case "\xa1\xb2\xc3\xd4","\xa1\xb2\x3c\x4d":order=binary.BigEndian;default:return errors.New("unsupported PCAP format")}
 link:=order.Uint32(head[20:24])&0xffff;record:=make([]byte,16);buf:=make([]byte,65536)
 for{_,e=io.ReadFull(r,record);if e==io.EOF{break};if e!=nil{return e};n:=int(order.Uint32(record[8:12]));if n<0||n>len(buf){return errors.New("invalid PCAP record length")};if _,e=io.ReadFull(r,buf[:n]);e!=nil{return e};if e=d.packet(buf[:n],link);e!=nil{return e}}
 out:=d.result();if !d.end||len(out)<20{return fmt.Errorf("incomplete IEX capture: end=%t, prices=%d",d.end,len(out))};return json.NewEncoder(os.Stdout).Encode(out)
}
func main(){if e:=run();e!=nil{fmt.Fprintln(os.Stderr,e);os.Exit(1)}}
