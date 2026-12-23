const messages=['استلمت','وصلت #١٠٠١','تم التسليم','استلمت ٢١٣ جنيه #١٠٠١','عهدتي','وردت الفلوس','عهدتي','خلصت الوردية']
return messages.map((text,i)=>({json:{source:'fixture',from:'SYN-R1',messageId:'msg-'+i,text}}))
