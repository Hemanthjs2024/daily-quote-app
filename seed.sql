-- Create Tables
create table if not exists public.quotes (
  id uuid default gen_random_uuid() primary key,
  text text not null,
  author text not null,
  category text not null,
  daily_date date unique -- For Quote of the Day logic
);

create table if not exists public.favorites (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  quote_id uuid references public.quotes not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, quote_id)
);

create table if not exists public.collections (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.collection_items (
  collection_id uuid references public.collections on delete cascade not null,
  quote_id uuid references public.quotes on delete cascade not null,
  primary key (collection_id, quote_id)
);

-- RLS Policies (Basic)
alter table public.quotes enable row level security;
create policy "Public quotes are viewable by everyone." on public.quotes for select using (true);

alter table public.favorites enable row level security;
create policy "Users can CRUD their own favorites." on public.favorites for all using (auth.uid() = user_id);

alter table public.collections enable row level security;
create policy "Users can CRUD their own collections." on public.collections for all using (auth.uid() = user_id);

alter table public.collection_items enable row level security;
create policy "Users can CRUD their own collection items." on public.collection_items for all using (
  exists ( select 1 from public.collections where id = collection_items.collection_id and user_id = auth.uid() )
);

-- Seed Data (100+ Quotes)
insert into public.quotes (text, author, category) values
('The only way to do great work is to love what you do.', 'Steve Jobs', 'Motivation'),
('Success is not final, failure is not fatal: It is the courage to continue that counts.', 'Winston Churchill', 'Success'),
('Believe you can and you''re halfway there.', 'Theodore Roosevelt', 'Motivation'),
('I have not failed. I''ve just found 10,000 ways that won''t work.', 'Thomas Edison', 'Success'),
('The future belongs to those who believe in the beauty of their dreams.', 'Eleanor Roosevelt', 'Motivation'),
('The best way to predict the future is to create it.', 'Peter Drucker', 'Wisdom'),
('You miss 100% of the shots you don''t take.', 'Wayne Gretzky', 'Motivation'),
('What lies behind us and what lies before us are tiny matters compared to what lies within us.', 'Ralph Waldo Emerson', 'Wisdom'),
('The only limit to our realization of tomorrow will be our doubts of today.', 'Franklin D. Roosevelt', 'Motivation'),
('It does not matter how slowly you go as long as you do not stop.', 'Confucius', 'Success'),
('Everything you''ve ever wanted is on the other side of fear.', 'George Addair', 'Motivation'),
('Hardships often prepare ordinary people for an extraordinary destiny.', 'C.S. Lewis', 'Wisdom'),
('Dream big and dare to fail.', 'Norman Vaughan', 'Motivation'),
('It always seems impossible until it''s done.', 'Nelson Mandela', 'Motivation'),
('Your time is limited, so don''t waste it living someone else''s life.', 'Steve Jobs', 'Wisdom'),
('Success usually comes to those who are too busy to be looking for it.', 'Henry David Thoreau', 'Success'),
('Don''t watch the clock; do what it does. Keep going.', 'Sam Levenson', 'Motivation'),
('Keep your face always toward the sunshine—and shadows will fall behind you.', 'Walt Whitman', 'Motivation'),
('Limit your "always" and your "nevers."', 'Amy Poehler', 'Wisdom'),
('If you look at what you have in life, you''ll always have more.', 'Oprah Winfrey', 'Wisdom'),
('If you set your goals ridiculously high and it''s a failure, you will fail above everyone else''s success.', 'James Cameron', 'Success'),
('Life is what happens when you''re busy making other plans.', 'John Lennon', 'Wisdom'),
('Spread love everywhere you go. Let no one ever come to you without leaving happier.', 'Mother Teresa', 'Love'),
('When you reach the end of your rope, tie a knot in it and hang on.', 'Franklin D. Roosevelt', 'Motivation'),
('Always remember that you are absolutely unique. Just like everyone else.', 'Margaret Mead', 'Humor'),
('Don''t judge each day by the harvest you reap but by the seeds that you plant.', 'Robert Louis Stevenson', 'Success'),
('The future depends on what you do today.', 'Mahatma Gandhi', 'Motivation'),
('Tell me and I forget. Teach me and I remember. Involve me and I learn.', 'Benjamin Franklin', 'Wisdom'),
('The best and most beautiful things in the world cannot be seen or even touched - they must be felt with the heart.', 'Helen Keller', 'Love'),
('It is during our darkest moments that we must focus to see the light.', 'Aristotle', 'Wisdom'),
('Whoever is happy will make others happy too.', 'Anne Frank', 'Love'),
('Do not go where the path may lead, go instead where there is no path and leave a trail.', 'Ralph Waldo Emerson', 'Success'),
('You will face many defeats in life, but never let yourself be defeated.', 'Maya Angelou', 'Motivation'),
('The greatest glory in living lies not in never falling, but in rising every time we fall.', 'Nelson Mandela', 'Success'),
('In the end, it''s not the years in your life that count. It''s the life in your years.', 'Abraham Lincoln', 'Wisdom'),
('Never let the fear of striking out keep you from playing the game.', 'Babe Ruth', 'Motivation'),
('Life is either a daring adventure or nothing at all.', 'Helen Keller', 'Life'),
('Many of life''s failures are people who did not realize how close they were to success when they gave up.', 'Thomas A. Edison', 'Success'),
('You have brains in your head. You have feet in your shoes. You can steer yourself any direction you choose.', 'Dr. Seuss', 'Motivation'),
('If life were predictable it would cease to be life, and be without flavor.', 'Eleanor Roosevelt', 'Life'),
('Life is 10% what happens to you and 90% how you react to it.', 'Charles R. Swindoll', 'Wisdom'),
('There is no charm equal to tenderness of heart.', 'Jane Austen', 'Love'),
('Love is a serious mental disease.', 'Plato', 'Humor'),
('Love is being stupid together.', 'Paul Valery', 'Humor'),
('Happiness is having a large, loving, caring, close-knit family in another city.', 'George Burns', 'Humor'),
('I haven’t spoken to my wife in years. I didn’t want to interrupt her.', 'Rodney Dangerfield', 'Humor'),
('I used to sell furniture for a living. The trouble was, it was my own.', 'Les Dawson', 'Humor'),
('I cook with wine, sometimes I even add it to the food.', 'W.C. Fields', 'Humor'),
('A day without sunshine is like, you know, night.', 'Steve Martin', 'Humor'),
('Behind every great man is a woman rolling her eyes.', 'Jim Carrey', 'Humor'),
('If you think you are too small to make a difference, try sleeping with a mosquito.', 'Dalai Lama', 'Humor'),
('My fake plants died because I did not pretend to water them.', 'Mitch Hedberg', 'Humor'),
('A smile is a curve that sets everything straight.', 'Phyllis Diller', 'Humor'),
('I''m outstanding at sleeping. I can do it with my eyes closed.', 'Unknown', 'Humor'),
('I don''t need a hair stylist, my pillow gives me a new hairstyle every morning.', 'Unknown', 'Humor'),
('Common sense is like deodorant. The people who need it most never use it.', 'Unknown', 'Humor'),
('I am on a seafood diet. I see food and I eat it.', 'Unknown', 'Humor'),
('I''m not lazy, I''m on energy saving mode.', 'Unknown', 'Humor'),
('I walk around like everything’s fine, but deep down, inside my shoe, my sock is sliding off.', 'Unknown', 'Humor'),
('I finally realized that people are prisoners of their phones... that''s why it''s called a "cell" phone.', 'Unknown', 'Humor'),
('I''m not arguing, I''m just explaining why I''m right.', 'Unknown', 'Humor'),
('I call my horses "Mayo" because Mayo neighs.', 'Unknown', 'Humor'),
('What did the ocean say to the beach? Nothing, it just waved.', 'Unknown', 'Humor'),
('Why don''t scientists trust atoms? Because they make up everything.', 'Unknown', 'Humor'),
('Light travels faster than sound. This is why some people appear bright until you hear them speak.', 'Alan Dundes', 'Humor'),
('The secret of success is to go from mistake to mistake without losing your enthusiasm.', 'Winston Churchill', 'Success'),
('Action is the foundational key to all success.', 'Pablo Picasso', 'Success'),
('Success is simple. Do what''s right, the right way, at the right time.', 'Arnold H. Glasow', 'Success'),
('The only place where success comes before work is in the dictionary.', 'Vidal Sassoon', 'Success'),
('Little things make big things happen.', 'John Wooden', 'Success'),
('Don''t be afraid to give up the good to go for the great.', 'John D. Rockefeller', 'Success'),
('I find that the harder I work, the more luck I seem to have.', 'Thomas Jefferson', 'Success'),
('Success is walking from failure to failure with no loss of enthusiasm.', 'Winston Churchill', 'Success'),
('Opportunities don''t happen. You create them.', 'Chris Grosser', 'Success'),
('Try not to become a man of success. Rather become a man of value.', 'Albert Einstein', 'Wisdom'),
('Stop chasing the money and start chasing the passion.', 'Tony Hsieh', 'Success'),
('All our dreams can come true if we have the courage to pursue them.', 'Walt Disney', 'Motivation'),
('Don''t let yesterday take up too much of today.', 'Will Rogers', 'Motivation'),
('You learn more from failure than from success. Don''t let it stop you. Failure builds character.', 'Unknown', 'Success'),
('It''s not whether you get knocked down, it''s whether you get up.', 'Vince Lombardi', 'Motivation'),
('If you are working on something that you really care about, you don''t have to be pushed. The vision pulls you.', 'Steve Jobs', 'Motivation'),
('People who are crazy enough to think they can change the world, are the ones who do.', 'Rob Siltanen', 'Motivation'),
('Failure will never overtake me if my determination to succeed is strong enough.', 'Og Mandino', 'Motivation'),
('Entrepreneurs are great at dealing with uncertainty and also very good at minimizing risk. That''s the classic entrepreneur.', 'Mohnish Pabrai', 'Success'),
('We may encounter many defeats but we must not be defeated.', 'Maya Angelou', 'Motivation'),
('Knowing is not enough; we must apply. Wishing is not enough; we must do.', 'Johann Wolfgang Von Goethe', 'Wisdom'),
('Whatever the mind of man can conceive and believe, it can achieve.', 'Napoleon Hill', 'Motivation'),
('Strive not to be a success, but rather to be of value.', 'Albert Einstein', 'Wisdom'),
('Two roads diverged in a wood, and I—I took the one less traveled by, And that has made all the difference.', 'Robert Frost', 'Wisdom'),
('I attribute my success to this: I never gave or took any excuse.', 'Florence Nightingale', 'Success'),
('You can''t cross the sea merely by standing and staring at the water.', 'Rabindranath Tagore', 'Motivation'),
('There is no royal road to success.', 'Euclid', 'Success'),
('The best revenge is massive success.', 'Frank Sinatra', 'Success'),
('The difference between a successful person and others is not a lack of strength, not a lack of knowledge, but rather a lack of will.', 'Vince Lombardi', 'Success'),
('An unexamined life is not worth living.', 'Socrates', 'Wisdom'),
('Eighty percent of success is showing up.', 'Woody Allen', 'Success'),
('If you can dream it, you can do it.', 'Walt Disney', 'Motivation'),
('To support others you have to stay upright yourself.', 'Peter Hoeg', 'Wisdom'),
('Count your age by friends, not years. Count your life by smiles, not tears.', 'John Lennon', 'Wisdom'),
('In three words I can sum up everything I''ve learned about life: it goes on.', 'Robert Frost', 'Wisdom'),
('You only live once, but if you do it right, once is enough.', 'Mae West', 'Wisdom'),
('Be the change that you wish to see in the world.', 'Mahatma Gandhi', 'Motivation')
on conflict do nothing;
