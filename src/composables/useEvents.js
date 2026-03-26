import { ref, onUnmounted } from 'vue';
import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  where, 
  orderBy,
  arrayUnion,
  arrayRemove,
  getDoc
} from 'firebase/firestore';

export default function useEvents() {
  const events = ref([]);
  const polls = ref([]);
  const loading = ref(false);
  const error = ref(null);

  let unsubscribeEvents = null;
  let unsubscribePolls = null;

  const fetchEvents = (userMajor = null, userRole = null) => {
    loading.value = true;
    const eventsQuery = query(
      collection(db, 'events'), 
      where('status', '==', 'confirmed')
    );

    unsubscribeEvents = onSnapshot(eventsQuery, (snapshot) => {
      const allEvents = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      
      // Filter by major if specified in event and user is a student
      events.value = allEvents.filter(event => {
        // If user is a club, they see everything
        if (userRole === 'club') return true;
        // If event is for everyone, show it
        if (event.targetAudience === 'Tous') return true;
        // If user is not logged in or doesn't have a major, only show 'Tous'
        if (!userMajor) return false;
        // Otherwise, match the major
        return event.targetAudience === userMajor;
      });
      
      loading.value = false;
    }, (err) => {
      error.value = err.message;
      loading.value = false;
    });
  };

  const fetchPolls = (userMajor = null, userRole = null) => {
    loading.value = true;
    const pollsQuery = query(
      collection(db, 'events'), 
      where('status', '==', 'poll')
    );

    unsubscribePolls = onSnapshot(pollsQuery, (snapshot) => {
      const allPolls = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

      // Filter by major if specified in poll and user is a student
      polls.value = allPolls.filter(poll => {
        // If user is a club, they see everything
        if (userRole === 'club') return true;
        // If poll is for everyone, show it
        if (poll.targetAudience === 'Tous') return true;
        // If user is not logged in or doesn't have a major, only show 'Tous'
        if (!userMajor) return false;
        // Otherwise, match the major
        return poll.targetAudience === userMajor;
      });

      loading.value = false;
    }, (err) => {
      error.value = err.message;
      loading.value = false;
    });
  };

  const addEvent = async (eventData) => {
    try {
      const docRef = await addDoc(collection(db, 'events'), {
        ...eventData,
        createdAt: new Date(),
        votes: [],
        dislikes: [],
        attendees: [],
        comments: [],
        status: eventData.isPoll ? 'poll' : 'confirmed'
      });
      return docRef.id;
    } catch (err) {
      throw err;
    }
  };

  const toggleVote = async (eventId, userId) => {
    const eventRef = doc(db, 'events', eventId);
    const eventSnap = await getDoc(eventRef);
    
    if (eventSnap.exists()) {
      const votes = eventSnap.data().votes || [];
      const dislikes = eventSnap.data().dislikes || [];
      
      if (votes.includes(userId)) {
        await updateDoc(eventRef, { votes: arrayRemove(userId) });
      } else {
        await updateDoc(eventRef, { 
          votes: arrayUnion(userId),
          dislikes: arrayRemove(userId) // Ensure mutual exclusivity
        });
      }
    }
  };

  const toggleDislike = async (eventId, userId) => {
    const eventRef = doc(db, 'events', eventId);
    const eventSnap = await getDoc(eventRef);
    
    if (eventSnap.exists()) {
      const dislikes = eventSnap.data().dislikes || [];
      const votes = eventSnap.data().votes || [];
      
      if (dislikes.includes(userId)) {
        await updateDoc(eventRef, { dislikes: arrayRemove(userId) });
      } else {
        await updateDoc(eventRef, { 
          dislikes: arrayUnion(userId),
          votes: arrayRemove(userId) // Ensure mutual exclusivity
        });
      }
    }
  };

  const addComment = async (eventId, commentData) => {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      comments: arrayUnion({
        ...commentData,
        createdAt: new Date()
      })
    });
  };

  const registerForEvent = async (eventId, userId) => {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      attendees: arrayUnion(userId)
    });
  };

  const unregisterFromEvent = async (eventId, userId) => {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      attendees: arrayRemove(userId)
    });
  };

  const fetchAttendees = async (userIds) => {
    if (!userIds || userIds.length === 0) return [];
    
    const attendees = [];
    for (const uid of userIds) {
      const userDoc = await getDoc(doc(db, 'users', uid));
      if (userDoc.exists()) {
        attendees.push(userDoc.data());
      }
    }
    return attendees;
  };

  const getEvent = async (id) => {
    const docRef = doc(db, 'events', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  };

  onUnmounted(() => {
    if (unsubscribeEvents) unsubscribeEvents();
    if (unsubscribePolls) unsubscribePolls();
  });

  return {
    events,
    polls,
    loading,
    error,
    fetchEvents,
    fetchPolls,
    addEvent,
    toggleVote,
    toggleDislike,
    addComment,
    registerForEvent,
    unregisterFromEvent,
    fetchAttendees,
    getEvent
  };
}
