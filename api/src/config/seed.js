import Category from '../models/category.model.js';

// Seeding Categories:
// pre-populating your database with data that needs to exist before your app can work properly.

const seedSystemCategories = async () => {
    try{
        // Check if system categories already exist
        const uncategorizedExists = await Category.findOne({ isSystem: true, name: 'Uncategorized' });
        const generalExists = await Category.findOne({ isSystem: true, name: 'General' });

        if (!uncategorizedExists) {
            await Category.create({
                name: 'Uncategorized',
                icon: '📁',
                color: '#1A56DB',
                isSystem: true,
            });
            console.log('System category "Uncategorized" seeded');
        }

        if (!generalExists) {
            await Category.create({
                name: 'General',
                icon: '📂',
                color: '#059669',
                isSystem: true,
            });
            console.log('System category "General" seeded');
        }

        if (uncategorizedExists && generalExists) {
            console.log('System categories already exist');
        }

    }
    catch(error){
        console.error('Error when seeding system categories: ', error);
    }
}

export default seedSystemCategories;