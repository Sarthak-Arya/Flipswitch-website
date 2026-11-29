import { Head } from '@inertiajs/react';
import { ForwardNotes } from '../Components/sections/ForwardNotes';
import { MarketingLayout } from '../Layouts/MarketingLayout';

// FlipSwitch Forward: the notes from our AI workshop, on the paper of the
// home page's advisory section. Old ?tab=resources links still land here.
export default function Forward() {
    return (
        <MarketingLayout>
            <Head title="FlipSwitch Forward" />

            <div className="advisory">
                <ForwardNotes />
            </div>
        </MarketingLayout>
    );
}
