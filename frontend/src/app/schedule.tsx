import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';

export default function ScheduleScreen() {
  const [activityType, setActivityType] = useState('Class');
  const [activityName, setActivityName] = useState('');
  const [day, setDay] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [repeat, setRepeat] = useState('Weekly');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [activities, setActivities] = useState<{
        id: number;
        type: string;
        name: string;
        day: string;
        startTime: string;
        endTime: string;
        repeat: string;
        }[]>([]);
  function handleAddActivity() {
    if (!activityName.trim() || !day || !startTime.trim() || !endTime.trim()) {
        alert('Please fill in all fields.');
        return;
    }
    const newActivity = {
        id: Date.now(),
        type: activityType,
        name: activityName.trim(),
        day: day,
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        repeat: repeat,
    };

    if (editingId !== null) {
        setActivities(activities.map((activity) =>
            activity.id === editingId ? { ...newActivity, id: editingId } : activity
        ));
        setEditingId(null);
    } else {
       setActivities([...activities, newActivity]);
    }
    setActivityName('');
    setDay('');
    setStartTime('');
    setEndTime('');
    alert('Activity added successfully!');
 }
 function handleDeleteActivity(id: number) {
    setActivities(activities.filter((activity) => activity.id !== id));
 }

 function handleEditActivity(id: number) {
    const activity = activities.find((item) => item.id === id);

    if (!activity) {
        return;
    }

    setEditingId(id);
    setActivityType(activity.type);
    setActivityName(activity.name);
    setDay(activity.day);
    setStartTime(activity.startTime);
    setEndTime(activity.endTime);
    setRepeat(activity.repeat);
 }

  return (
    <ScrollView style={{ flex: 1, padding: 20, backgroundColor: 'white' }}> 
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        My Schedule
      </Text>

      <Text style={{ marginBottom: 10 }}>Activity Type</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 }}>
        {['Class', 'Work', 'Study', 'Other'].map((type) => (
            <TouchableOpacity
                key={type}
                onPress={() => setActivityType(type)}
                style={{
                padding: 12,
                marginRight: 10,
                marginBottom: 10,
                borderRadius: 8,
                backgroundColor: activityType === type ? '#007AFF' : '#eeeeee',
                }}
            >
                <Text style={{ color: activityType === type ? 'white' : 'black' }}>
                {type}
                </Text>
            </TouchableOpacity>
        ))}
      </View>

      <Text style={{ marginBottom: 10 }}>Activity Name</Text>
      <TextInput
        style={{
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            padding: 12,
            marginBottom: 20,
        }}
        placeholder="Example: Statistics, Work, Gym"
        value={activityName}
        onChangeText={setActivityName}
      />

      <Text style={{ marginBottom: 10 }}>Day of the Week</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 }}>
        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((item) => (
            <TouchableOpacity
                key={item}
                onPress={() => setDay(item)}
                style={{
                    padding: 12,
                    marginRight: 10,
                    marginBottom: 10,
                    borderRadius: 8,
                    backgroundColor: day === item ? '#007AFF' : '#eeeeee',
                }}
            >
                <Text style={{ color: day === item ? 'white' : 'black' }}>
                    {item}
                </Text>
            </TouchableOpacity>
        ))}
      </View>

      <Text style={{ marginBottom: 10 }}>Start Time</Text>
      <TextInput
        style={{
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            padding: 12,
            marginBottom: 20,
        }}
        placeholder="Example: 09:00"
        value={startTime}
        onChangeText={setStartTime}
        />

        <Text style={{ marginBottom: 10 }}>End Time</Text>
        <TextInput
        style={{
            borderWidth: 1,
            borderColor: '#ccc',
            borderRadius: 8,
            padding: 12,
            marginBottom: 20,
        }}
        placeholder="Example: 10:15"
        value={endTime}
        onChangeText={setEndTime}
      />

      <Text style={{ marginBottom: 10 }}>Repeat</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 }}>
        {['One-time', 'Daily', 'Weekly'].map((item) => (
            <TouchableOpacity
                key={item}
                onPress={() => setRepeat(item)}
                style={{
                    padding: 12,
                    marginRight: 10,
                    marginBottom: 10,
                    borderRadius: 8,
                    backgroundColor: repeat === item ? '#007AFF' : '#eeeeee',
                }}
            >
                <Text style={{ color: repeat === item ? 'white' : 'black' }}>
                    {item}
                </Text>
            </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        onPress={handleAddActivity}
        style={{
            backgroundColor: '#007AFF',
            padding: 15,
            borderRadius: 8,
            alignItems: 'center',
            marginBottom: 30,
        }}
      > 
        <Text style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}>
            Add Activity
        </Text>
    </TouchableOpacity>

    <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 15 }}>
        My Activities
    </Text>
    {activities.length === 0 ? (
        <Text>No activities added yet.</Text>
    ) : (
         activities.map((activity) => (
            <View
                key={activity.id}
                style={{
                    padding: 15,
                    borderWidth: 1,
                    borderColor: '#ccc',
                    borderRadius: 8,
                    marginBottom: 10,
                }}
            >
                <Text style={{ fontWeight: 'bold', fontSize: 16 }}>
                    {activity.name}
                </Text>

                <Text>Type: {activity.type}</Text>
                <Text>Day: {activity.day}</Text>
                <Text>Time: {activity.startTime} - {activity.endTime}</Text>
                <Text>Repeat: {activity.repeat}</Text>

                <TouchableOpacity
                    onPress={() => handleEditActivity(activity.id)}
                    style={{
                        backgroundColor: '#007AFF',
                        padding: 10,
                        borderRadius: 8,
                        alignItems: 'center',
                        marginTop: 10,
                    }}
                >
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>
                        Edit
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => handleDeleteActivity(activity.id)}
                    style={{
                        backgroundColor: '#FF3B30',
                        padding: 10,
                        borderRadius: 8,
                        alignItems: 'center',
                        marginTop: 10,
                    }}
                >
                    <Text style={{ color: 'white', fontWeight: 'bold' }}>
                        Delete
                    </Text>
                </TouchableOpacity>
            </View>
        ))
    )}
    </ScrollView>
  );
}